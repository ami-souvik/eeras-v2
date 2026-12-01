(function () {
  const mainProductImage = document.getElementById('mainProductImage');
  const thumbCards = document.querySelectorAll('.thumb-card[data-full]');
  const productBack = document.querySelector('.product-back');
  const productInfo = document.querySelector('.zeyra-product-page .product-info');

  const updateProductBackPosition = () => {
    if (!productBack || !productInfo || window.innerWidth < 1024) {
      document.documentElement.style.removeProperty('--zg-product-back-left');
      return;
    }

    document.documentElement.style.setProperty(
      '--zg-product-back-left',
      `${productInfo.getBoundingClientRect().left}px`
    );
  };

  if (productBack) {
    productBack.addEventListener('click', () => {
      if (window.history.length > 1) {
        window.history.back();
        return;
      }

      if (productBack.dataset.backUrl) {
        window.location.href = productBack.dataset.backUrl;
      }
    });

    window.addEventListener('resize', updateProductBackPosition);
    window.addEventListener('load', updateProductBackPosition);
    updateProductBackPosition();
  }

  if (mainProductImage && thumbCards.length) {
    thumbCards.forEach((thumbCard) => {
      thumbCard.addEventListener('click', () => {
        mainProductImage.src = thumbCard.dataset.full;
        mainProductImage.alt = thumbCard.dataset.alt || mainProductImage.alt;

        thumbCards.forEach((card) => card.classList.remove('is-active'));
        thumbCard.classList.add('is-active');
      });
    });
  }

  const toneSections = document.querySelectorAll('.zeyra-product-page [data-header-tone]');

  const updateProductHeaderTone = () => {
    if (!document.body) {
      return;
    }

    const sampleY = window.innerWidth <= 767 ? 88 : 44;
    let tone = 'dark';

    toneSections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= sampleY && rect.bottom > sampleY) {
        tone = section.dataset.headerTone || 'dark';
      }
    });

    document.body.classList.remove(
      'zg-home-header-light',
      'zg-home-header-dark',
      'zg-story-header-light',
      'zg-story-header-dark'
    );
    document.body.classList.toggle('zg-product-header-light', tone === 'light');
    document.body.classList.toggle('zg-product-header-dark', tone !== 'light');
  };

  if (toneSections.length) {
    window.addEventListener('scroll', updateProductHeaderTone, { passive: true });
    window.addEventListener('resize', updateProductHeaderTone);
    window.addEventListener('load', updateProductHeaderTone);
    updateProductHeaderTone();
  }
})();