document.addEventListener('DOMContentLoaded', () => {
  const uploadBtn = document.getElementById('upload-btn');
  const widthInput = document.getElementById('width-input');
  const heightInput = document.getElementById('height-input');
  const alphaToggle = document.getElementById('alpha-toggle');
  const generateBtn = document.getElementById('generate-btn');
  const downloadBtn = document.getElementById('download-btn');
  const previewCanvas = document.getElementById('preview-canvas');
  const placeholder = document.getElementById('placeholder');
  const sizeBtns = document.querySelectorAll('.size-btn');

  let imageFile = null;

  uploadBtn.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      imageFile = e.target.files[0];
      placeholder.style.display = 'none';
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const ctx = previewCanvas.getContext('2d');
          previewCanvas.width = img.width;
          previewCanvas.height = img.height;
          ctx.drawImage(img, 0, 0);
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(imageFile);
    }
  });

  sizeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const size = btn.dataset.size;
      widthInput.value = size;
      heightInput.value = size;
    });
  });

  generateBtn.addEventListener('click', () => {
    if (!imageFile) {
      alert('请先上传一张图片');
      return;
    }

    const width = parseInt(widthInput.value) || 32;
    const height = parseInt(heightInput.value) || 32;
    const keepAlpha = alphaToggle.checked;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const resultCanvas = document.createElement('canvas');
        resultCanvas.width = width;
        resultCanvas.height = height;
        const ctx = resultCanvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;

        if (!keepAlpha) {
          ctx.fillStyle = '#fff';
          ctx.fillRect(0, 0, width, height);
        }

        const scale = Math.min(width / img.width, height / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const dx = (width - drawW) / 2;
        const dy = (height - drawH) / 2;

        ctx.drawImage(img, dx, dy, drawW, drawH);

        if (!keepAlpha) {
          const imageData = ctx.getImageData(0, 0, width, height);
          const data = imageData.data;
          for (let i = 0; i < data.length; i += 4) {
            data[i + 3] = 255;
          }
          ctx.putImageData(imageData, 0, 0);
        }

        const dataUrl = resultCanvas.toDataURL('image/png');
        const previewCtx = previewCanvas.getContext('2d');
        previewCanvas.width = width;
        previewCanvas.height = height;
        const pixelatedImg = new Image();
        pixelatedImg.onload = () => {
            previewCtx.clearRect(0, 0, width, height);
            previewCtx.drawImage(pixelatedImg, 0, 0);
        };
        pixelatedImg.src = dataUrl;

        downloadBtn.href = dataUrl;
        downloadBtn.download = `pixelated-${width}x${height}.png`;
        downloadBtn.style.display = 'inline-block';
        placeholder.style.display = 'none';
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(imageFile);
  });
});

