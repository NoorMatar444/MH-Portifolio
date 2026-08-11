/**
 * Loads cropped project images from localStorage into home.html.
 * Images are saved by editor.html / script.js after cropping.
 */
(function loadStoredProjectImages() {
  const STORAGE_PREFIX = "mh-project-";

  document.querySelectorAll(".project-img[data-project-id]").forEach((img) => {
    const projectId = img.dataset.projectId;
    const stored = localStorage.getItem(`${STORAGE_PREFIX}${projectId}`);

    if (stored) {
      img.src = stored;
    }
  });
})();
