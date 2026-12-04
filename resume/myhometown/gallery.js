const photoDialog = document.querySelector('#photo-dialog');
const fullPhoto = document.querySelector('#full-photo');
const photoCaption = document.querySelector('#photo-caption');

// The links also open the image directly when JavaScript is unavailable.
for (const link of document.querySelectorAll('.beach-photo')) {
  link.addEventListener('click', (event) => {
    if (!photoDialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    fullPhoto.src = link.href;
    fullPhoto.alt = link.querySelector('img').alt;
    photoCaption.textContent = link.dataset.caption;
    photoDialog.showModal();
  });
}

photoDialog.addEventListener('click', (event) => {
  if (event.target === photoDialog) {
    photoDialog.close();
  }
});
