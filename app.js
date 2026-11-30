const form = document.querySelector("#controls");
const artwork = document.querySelector("#art");
const status = document.querySelector("#status");
const palettes = {
  berry: ["#3b1147", "#ff934d", "#fff3de", "#1d1220"],
  ink: ["#102d33", "#82e3be", "#e8ffed", "#102d33"],
  plum: ["#391851", "#f5ef6c", "#fff2df", "#391851"],
};

function updateArt() {
  const [base, accent, text, footer] = palettes[form.elements.palette.value];
  document.querySelector("#base").setAttribute("fill", base);
  document.querySelector("#shape").setAttribute("fill", accent);
  document.querySelector("#lines").setAttribute("stroke", accent);
  document.querySelector("#words").setAttribute("fill", text);
  document.querySelector("#art-footer").setAttribute("fill", footer);
  for (const name of ["headline", "detail", "footer"]) {
    const line = document.querySelector("#art-" + name);
    line.textContent = form.elements[name].value;
    line.removeAttribute("textLength");
    line.removeAttribute("lengthAdjust");
    if (line.getComputedTextLength() > 790) {
      line.setAttribute("textLength", "790");
      line.setAttribute("lengthAdjust", "spacingAndGlyphs");
    }
  }
}

function asSVG() {
  return new Blob([new XMLSerializer().serializeToString(artwork)], { type: "image/svg+xml;charset=utf-8" });
}

function save(blob, extension) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = "poster." + extension;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
  status.textContent = "Downloaded poster." + extension;
}

form.addEventListener("input", updateArt);
form.addEventListener("submit", (event) => event.preventDefault());
document.querySelector("#svg").addEventListener("click", () => save(asSVG(), "svg"));
document.querySelector("#png").addEventListener("click", async () => {
  const source = URL.createObjectURL(asSVG());
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1100;
    canvas.getContext("2d").drawImage(image, 0, 0);
    const png = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (png) save(png, "png");
    else status.textContent = "PNG export failed. Try exporting SVG.";
  } catch {
    status.textContent = "PNG export failed. Try exporting SVG.";
  } finally {
    URL.revokeObjectURL(source);
  }
});
updateArt();
