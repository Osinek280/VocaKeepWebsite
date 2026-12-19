<?php
declare(strict_types=1);
// Can also run through an authenticated, temporary test runner on the PHP host.
if (!class_exists('VocaKeepForms')) require __DIR__ . '/../server/FormService.php';
$checks = [];
$files = [];
function expect(bool $condition, string $name): void {
    global $checks;
    if (!$condition) throw new RuntimeException($name);
    $checks[] = $name;
}
function fixture(Closure $transport, array $extra = []): VocaKeepForms {
    global $files;
    $path = tempnam(sys_get_temp_dir(), 'vkforms-'); $files[] = $path;
    return new VocaKeepForms(array_replace([
        'templates'=>['en'=>5,'pl'=>6,'de'=>7,'es'=>8,'fr'=>9,'uk'=>10],
        'list_id'=>3, 'site_url'=>'https://vocakeep.com', 'state_path'=>$path,
        'state_secret'=>'test-only-secret', 'hourly_limit'=>10, 'daily_limit'=>180,
    ], $extra), $transport);
}
function submission(array $extra = []): array {
    static $number = 0;
    return array_replace(['kind'=>'contact','email'=>'person@example.org','language'=>'pl','topic'=>'bug','message'=>'Test message', 'requestId'=>sprintf('00000000-0000-4000-8000-%012d', ++$number)], $extra);
}
try {
    $calls=[];
    $service=fixture(function ($method,$path,$body) use (&$calls) { $calls[]=[$method,$path,$body]; return ['status'=>201,'body'=>[]]; });
    $input=submission();
    expect($service->submit($input,'192.0.2.1')['status']===202,'contact accepted after provider success');
    expect($calls[0][1]==='/smtp/email' && $calls[0][2]['to'][0]['email']==='contact@vocakeep.com','contact goes only to support inbox');
    expect($calls[0][2]['replyTo']['email']===$input['email'],'reply goes to validated submitter');
    expect(str_contains($calls[0][2]['textContent'],'Page language: pl'),'contact language included');
    expect($service->submit($input,'192.0.2.1')['status']===202 && count($calls)===1,'retry of identical request does not send twice');
    expect($service->submit(array_replace($input,['message'=>'Changed']),'192.0.2.1')['status']===409,'request ID cannot be reused with changed content');
    foreach ([['email'=>"a@example.org\r\nBcc: other@example.org"],['language'=>'unknown'],['language'=>[]],['message'=>'   '],['message'=>str_repeat('ą',5001)],['topic'=>'invalid'],['requestId'=>'invalid'],['requestId'=>str_repeat('-',36)]] as $invalid) {
        expect($service->submit(submission($invalid),'192.0.2.1')['status']===422,'invalid payload rejected: '.implode(',',array_keys($invalid)));
    }
    expect($service->submit(submission(['website'=>'bot.example']),'192.0.2.1')['status']===202 && count($calls)===1,'honeypot does not send');
    $doiCalls=[];
    $doi=fixture(function ($method,$path,$body) use (&$doiCalls) { $doiCalls[]=[$method,$path,$body]; return ['status'=>$method==='GET'?404:201,'body'=>[]]; });
    expect($doi->submit(submission(['kind'=>'waitlist']),'192.0.2.2')['status']===422,'waitlist requires explicit consent');
    foreach(['',true,[], 'unknown-version'] as $consent) {
        expect($doi->submit(submission(['kind'=>'waitlist','consent'=>$consent]),'192.0.2.2')['status']===422,'unknown consent flow cannot subscribe');
    }
    $welcomeCopy=json_decode(file_get_contents(__DIR__.'/../server/welcome-copy.json'),true,512,JSON_THROW_ON_ERROR);
    foreach (['en'=>5,'pl'=>6,'de'=>7,'es'=>8,'fr'=>9,'uk'=>10] as $language=>$template) {
        expect($doi->submit(submission(['kind'=>'waitlist','consent'=>'ios-launch-button-v2','language'=>$language,'email'=>$language.'@example.org']),'192.0.2.2')['status']===202,'DOI accepted for '.$language);
        $request=end($doiCalls);
        expect($request[1]==='/contacts/doubleOptinConfirmation' && $request[2]['templateId']===$template && $request[2]['attributes']['WAITLIST_LANGUAGE']===$language,'correct template and language for '.$language);
        expect($request[2]['includeListIds']===[3] && str_ends_with($request[2]['redirectionUrl'],'/ios-waitlist/?confirmed=1'),'confirmation adds only to iOS list and uses fixed redirect');
        expect($request[2]['attributes']['WAITLIST_WELCOME_SUBJECT']===$welcomeCopy[$language]['subject'],'localized welcome subject is recorded for '.$language);
        expect($request[2]['attributes']['WAITLIST_CONSENT']==='ios-launch-button-v2','button consent is recorded accurately for '.$language);
    }
    expect(count(array_filter($doiCalls,fn($call)=>$call[1]==='/smtp/email'))===0,'form never sends the final confirmation before DOI completion');
    $legacyCalls=[];
    $legacy=fixture(function($method,$path,$body)use(&$legacyCalls){$legacyCalls[]=[$method,$path,$body];return ['status'=>$method==='GET'?404:201,'body'=>[]];});
    $legacyInput=submission(['kind'=>'waitlist','consent'=>'yes']);
    expect($legacy->submit($legacyInput,'192.0.2.15')['status']===202 && end($legacyCalls)[2]['attributes']['WAITLIST_CONSENT']==='ios-launch-v1','older checkbox clients retain their original consent record');
    expect($legacy->submit(array_replace($legacyInput,['consent'=>'ios-launch-button-v2']),'192.0.2.15')['status']===409,'request ID cannot silently change consent mechanism');
    foreach ([['listIds'=>[3]],['emailBlacklisted'=>true,'listIds'=>[]]] as $existing) {
        $writes=0;
        $service=fixture(function($method,$path,$body) use($existing,&$writes) { if($method!=='GET')$writes++; return ['status'=>200,'body'=>$existing]; });
        expect($service->submit(submission(['kind'=>'waitlist','consent'=>'yes']),'192.0.2.3')['status']===202 && $writes===0,'confirmed or unsubscribed contact is not silently resubscribed');
    }
    $writes=0;
    $uncertain=fixture(function() use(&$writes){$writes++; return ['status'=>0,'body'=>[]];});
    $input=submission();
    expect($uncertain->submit($input,'192.0.2.4')['body']['code']==='uncertain','unknown provider outcome is not success');
    $uncertain->submit($input,'192.0.2.4');
    expect($writes===1,'uncertain send is not duplicated on retry');
    $reads=0; $writes=0;
    $lookup=fixture(function($method) use(&$reads,&$writes) {
        if($method==='GET') return ['status'=>++$reads===1?503:404,'body'=>[]];
        $writes++; return ['status'=>201,'body'=>[]];
    });
    $input=submission(['kind'=>'waitlist','consent'=>'yes']);
    expect($lookup->submit($input,'192.0.2.8')['body']['code']==='provider_unavailable' && $writes===0,'failed lookup does not claim an uncertain send');
    expect($lookup->submit($input,'192.0.2.8')['status']===202 && $writes===1,'lookup failure can be retried immediately with same request');
    $attempts=0;
    $rejected=fixture(function() use(&$attempts){return ['status'=>++$attempts===1?429:201,'body'=>[]];});
    $input=submission();
    expect($rejected->submit($input,'192.0.2.8')['body']['code']==='provider_unavailable','definitive provider rejection is not success');
    expect($rejected->submit($input,'192.0.2.8')['status']===202 && $attempts===2,'definitive rejection permits retry');
    $attempts=0;
    $serverError=fixture(function() use(&$attempts){$attempts++;return ['status'=>503,'body'=>[]];});
    $input=submission();
    expect($serverError->submit($input,'192.0.2.8')['body']['code']==='uncertain','provider server error may have accepted the send');
    $serverError->submit($input,'192.0.2.8');
    expect($attempts===1,'provider server error is not automatically sent twice');
    $recipient=fixture(fn($method)=>['status'=>$method==='GET'?404:201,'body'=>[]]);
    $input=submission(['kind'=>'waitlist','consent'=>'yes']);
    $recipient->submit($input,'192.0.2.10',10000);
    expect($recipient->submit($input,'192.0.2.11',10001)['status']===202,'same request retry bypasses recipient cooldown without another email');
    expect($recipient->submit(submission(['kind'=>'waitlist','consent'=>'yes','email'=>'PERSON@example.org']),'192.0.2.11',10001)['status']===429,'recipient cooldown applies across IPs and email casing');
    foreach([10060,10120] as $now) expect($recipient->submit(submission(['kind'=>'waitlist','consent'=>'yes']),'192.0.2.11',$now)['status']===202,'confirmation can be resent after cooldown');
    expect($recipient->submit(submission(['kind'=>'waitlist','consent'=>'yes']),'192.0.2.12',10180)['status']===429,'recipient hourly cap applies across IPs');
    expect($recipient->submit(submission(['kind'=>'waitlist','consent'=>'yes']),'192.0.2.12',13600)['status']===202,'recipient limit expires after one hour');
    $limited=fixture(fn()=>['status'=>201,'body'=>[]],['hourly_limit'=>1]);
    $limited->submit(submission(),'192.0.2.5',10000);
    expect($limited->submit(submission(),'192.0.2.5',10001)['status']===429,'hourly rate limit enforced');
    expect($limited->submit(submission(),'192.0.2.5',14000)['status']===202,'expired hourly counter is cleared');
    $global=fixture(fn()=>['status'=>201,'body'=>[]],['daily_limit'=>1]);
    $global->submit(submission(),'192.0.2.6',10000);
    expect($global->submit(submission(),'192.0.2.7',10001)['status']===429,'global quota limits multi-IP abuse');
    $budget=fixture(fn($method)=>['status'=>$method==='GET'?404:201,'body'=>[]],['daily_limit'=>2]);
    expect($budget->submit(submission(['kind'=>'waitlist','consent'=>'yes']),'192.0.2.13')['status']===202,'daily budget reserves both waitlist emails');
    expect($budget->submit(submission(),'192.0.2.14')['status']===429,'post-confirmation email cost cannot exceed daily email budget');
    $corrupt=tempnam(sys_get_temp_dir(),'vkforms-'); $files[]=$corrupt;
    file_put_contents($corrupt,'{"requests":');
    $writes=0;
    $broken=fixture(function() use(&$writes){$writes++;return ['status'=>201,'body'=>[]];},['state_path'=>$corrupt]);
    try { $broken->submit(submission(),'192.0.2.7'); expect(false,'corrupt state must fail closed'); }
    catch(JsonException $error) { expect($writes===0,'corrupt state never bypasses limits or sends mail'); }
    foreach($files as $file) {
        $state=file_get_contents($file);
        expect(!str_contains($state,'person@example.org') && !str_contains($state,'Test message') && !str_contains($state,'192.0.2.'),'state contains no raw email, message or IP');
    }
    echo json_encode(['ok'=>true,'checks'=>count($checks)],JSON_THROW_ON_ERROR);
} finally { foreach($files as $file) { if(is_file($file))unlink($file); if(is_file($file.'.lock'))unlink($file.'.lock'); } }
