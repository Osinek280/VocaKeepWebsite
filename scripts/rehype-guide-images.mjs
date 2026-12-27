/** Give Markdown screenshots the same responsive delivery as the landing page. */
export default function guideImages() {
  return (tree, file) => {
    const wide = /[/\\]features[/\\]index\.md$/.test(file.path || "");
    const visit = (node) => {
      if (
        node.type === "element" &&
        node.tagName === "img" &&
        String(node.properties?.src).includes("assets/screens/")
      ) {
        Object.assign(node.properties, {
          widths: [300, 600, 900, 1200],
          sizes: wide
            ? "(max-width: 640px) calc(100vw - 48px), 560px"
            : "(max-width: 360px) calc(100vw - 48px), 300px",
          quality: 90,
          loading: "lazy",
          decoding: "async",
        });
      }
      node.children?.forEach(visit);
    };
    visit(tree);
  };
}
