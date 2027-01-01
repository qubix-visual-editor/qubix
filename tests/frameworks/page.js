export function documentFor(runtime) {
  if (window.importedPage) {
    const checked = runtime.validateConfig(window.importedPage);

    if (!checked.success) throw checked.error;

    return checked.data;
  }

  const hero = runtime.createBlock("hero");
  const rich = runtime.createBlock("richText");

  rich.props.content = "<p>Hello <strong>Qubix</strong></p>";

  const text = runtime.createBlock("text");

  text.props.text = "Body text";
  text.props.textAlign = ["left", "right"];

  const gallery = runtime.createBlock("box");
  const photo = runtime.createBlock("image");
  const linkedPhoto = runtime.createBlock("image");

  gallery.props.layoutType = ["grid", "flex"];
  gallery.props.columnsCount = ["2"];
  gallery.props.direction = ["column", "row"];
  gallery.props.reverse = [false, true];
  photo.props.url = [{ url: "/photo.svg", aspect: "64x32" }];
  photo.props.objectFit = ["contain", "cover"];
  linkedPhoto.props.url = photo.props.url;
  linkedPhoto.props.link = { href: "/details", isNewTab: true };
  gallery.children = [photo, linkedPhoto];

  const box = runtime.createBlock("box");

  box.styles = { borderWidth: [2, 4] };
  box.children = [text, rich, gallery];

  const action = runtime.createBlock("hero");

  action.props.title = "Buy";

  const result = runtime.validateConfig({
    blocks: [hero, box],
    modals: { details: { title: "Details", blocks: [action] } },
  });

  if (!result.success) throw result.error;

  return result.data;
}

export const actions = {
  addToCart: ({ nodeId }) => {
    if (!nodeId) throw Error("Missing id");

    document.body.dataset.calls = String(1 + Number(document.body.dataset.calls || 0));
  },
};

export const persistence = {
  async onSave(page) {
    window.saved = structuredClone(page);
  },
  async onPublish(page) {
    window.published = structuredClone(page);
  },
};
