---
title: "📥 Importar entradas"
seoTitle: "Importar vocabulario desde CSV y JSON | VocaKeep"
description: "Agregue una hoja de cálculo o restaure una exportación VocaKeep. repaso de entradas individuales y decida cómo manejar los duplicados antes de guardarlos."
---

## Elige un archivo

Vaya a **Perfil → Importar entradas** o elija importar durante la configuración. Seleccione una hoja de cálculo CSV o una exportación JSON de VocaKeep. Si el archivo no se puede leer, verifique que contenga datos y utilice un formato compatible.

Para JSON, verifique la versión del archivo, la fecha de exportación y si incluye progreso. Salta directamente a la vista previa. Para CSV, verifique el separador, la codificación y si la primera fila contiene encabezados.

## Asignar columnas CSV

Aquí hay un ejemplo mínimo de frases en italiano. Guarde las dos líneas siguientes como un archivo CSV UTF-8.

```text
term,translation
in ritardo,late
```

Elija **Coma** y habilite **La primera fila es un encabezado**. Haga coincidir la primera columna con **Término** y la segunda con **Traducción**. Establezca italiano e inglés como idiomas predeterminados y **Expresión** como tipo de entrada predeterminado.

- También puedes utilizar un punto y coma, tabulación o barra vertical como separador.
- Para listas mixtas, asigne el idioma del término, el idioma de traducción y el tipo de entrada de las columnas. Utilice el campo de significado para modismos y valor numérico para números.
- Los campos opcionales incluyen parte del discurso, estado favorito, etiquetas, contextos y traducciones de contexto. Separe varias etiquetas con comas dentro de una celda entre comillas.
- Para ejemplos numerados y fragmentos resaltados, [exportar un CSV](../export/) con una entrada de ejemplo y seguir su diseño.

## Consulta la vista previa

Abra **Necesita atención** primero. Expanda una fila para comprobar sus detalles y advertencias. Anule la selección de las entradas que no desee. Se omiten las filas no válidas. Una advertencia puede significar que solo se omitirá una parte de una entrada, como un contexto o un historial de aprendizaje no válido.

Elija si desea habilitar repasoss regulares para nuevas entradas. Con JSON, puede conservar la configuración de entrada por vocabulario del archivo. Verifique el valor predeterminado que se muestra para ver si faltan configuraciones. Las entradas existentes mantienen su cambio de repaso local.

## Manejar duplicados

VocaKeep compara el término y ambos idiomas, ignorando las diferencias en el uso de mayúsculas. Un identificador JSON coincidente también puede vincularse a una entrada existente. Dentro de un archivo, la primera coincidencia válida tiene prioridad. Anular la selección no promoverá un duplicado posterior.

**Omitir existente** mantiene las entradas local y el progreso sin cambios. **Sobrescribir existentes** actualiza los campos de entrada y mantiene las etiquetas existentes. Si el término y la traducción siguen siendo los mismos, se añaden nuevos ejemplos válidos sin repetir otros idénticos. Cambiar el término o la traducción puede reemplazar los ejemplos.

> Elija **Importar progreso de estudio** solo si desea restaurar el historial JSON. Combinado con la sobrescritura, puede reemplazar el historial y las fechas de repetición espaciadas locales. [Exportar una copia](../export/) antes de fusionar dos diccionarios.

## Confirmar la importación

Toque **Importar entradas** y verifique los totales de adiciones, sobrescrituras, filas omitidas y progreso restaurado. Puedes importar otro archivo o volver a tu perfil. Si el diccionario cambió durante la vista previa, verifique el archivo nuevamente antes de importarlo.
