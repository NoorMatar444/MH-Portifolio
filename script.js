// ─── Grab HTML elements once (so we don't search the DOM repeatedly) ───
const fileInput = document.getElementById("file-input");
const fileNameInput = document.getElementById("file-name");
const projectSelect = document.getElementById("project-select");
const image = document.getElementById("image");
const imageContainer = document.getElementById("image-container");
const stageEmpty = document.getElementById("stage-empty");
const editorOptions = document.getElementById("editor-options");
const editorActions = document.getElementById("editor-actions");
const rotateLeftBtn = document.getElementById("rotate-left");
const rotateRightBtn = document.getElementById("rotate-right");
const resetCropBtn = document.getElementById("reset-crop");
const downloadBtn = document.getElementById("download-btn");
const previewImage = document.getElementById("preview-image");
const previewPlaceholder = document.getElementById("preview-placeholder");
const applyStatus = document.getElementById("apply-status");

// Cropper instance — starts empty, created after user picks a file
let cropper = null;

// Fixed export size (matches portfolio project cards: 3:2 ratio)
const EXPORT_WIDTH = 1200;
const EXPORT_HEIGHT = 800;

// localStorage key prefix — must match load-project-images.js
const STORAGE_PREFIX = "mh-project-";

/**
 * Show or hide a panel by toggling the "is-hidden" CSS class.
 */
function setVisible(element, visible) {
  element.classList.toggle("is-hidden", !visible);
}

/**
 * Tear down the current Cropper instance safely.
 */
function destroyCropper() {
  if (cropper) {
    cropper.destroy();
    cropper = null;
  }
}

/** Current project id (e.g. "england-germany") from the dropdown */
function getProjectId() {
  return projectSelect.value;
}

// Keep hidden file-name input in sync with dropdown
projectSelect.addEventListener("change", () => {
  fileNameInput.value = projectSelect.value;
  setVisible(applyStatus, false);
});

/**
 * When user selects a photo from their computer.
 */
fileInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    destroyCropper();

    image.src = reader.result;

    setVisible(stageEmpty, false);
    setVisible(imageContainer, true);
    setVisible(editorOptions, true);
    setVisible(editorActions, true);
    setVisible(applyStatus, false);

    previewImage.src = "";
    setVisible(previewImage, false);
    setVisible(previewPlaceholder, true);

    cropper = new Cropper(image, {
      aspectRatio: 3 / 2,
      viewMode: 1,
      autoCropArea: 1,
    });
  };

  reader.readAsDataURL(file);
});

rotateLeftBtn.addEventListener("click", () => {
  cropper?.rotate(-90);
});

rotateRightBtn.addEventListener("click", () => {
  cropper?.rotate(90);
});

resetCropBtn.addEventListener("click", () => {
  cropper?.reset();
});

/**
 * Save cropped image to localStorage so home.html can display it,
 * download the JPG file, and show a success message.
 */
downloadBtn.addEventListener("click", () => {
  if (!cropper) return;

  const canvas = cropper.getCroppedCanvas({
    width: EXPORT_WIDTH,
    height: EXPORT_HEIGHT,
  });

  if (!canvas) return;

  const projectId = getProjectId();
  const previewUrl = canvas.toDataURL("image/jpeg", 0.82);

  // Save to browser storage — home.html reads this on load
  localStorage.setItem(`${STORAGE_PREFIX}${projectId}`, previewUrl);

  previewImage.src = previewUrl;
  setVisible(previewImage, true);
  setVisible(previewPlaceholder, false);

  const downloadName = `${projectId}.jpg`;

  canvas.toBlob(
    (blob) => {
      if (!blob) return;

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = downloadName;
      link.click();
      URL.revokeObjectURL(url);
    },
    "image/jpeg",
    0.82
  );

  applyStatus.innerHTML =
    `Applied to <strong>${projectId}</strong>. Open <a href="home.html#projects">home.html</a> to see it.`;
  setVisible(applyStatus, true);
});
