(function () {
  const initZeyraCart = () => {
    const getDrawer = () =>
      document.getElementById('zeyra-cart-drawer');

    let lockedScrollY = 0;
    let autoOpenTimer = null;
    let lastCartTrigger = null;
    let cartReadyPromise = Promise.resolve();
    let cartOperationPromise = Promise.resolve();

    const debugLog = (message, details) => {
      if (typeof details === 'undefined') {
        console.log(`[Zeyra Cart] ${message}`);
        return;
      }

      console.log(`[Zeyra Cart] ${message}`, details);
    };

    const lockPageScroll = () => {
      if (
        document.body.dataset.zeyraScrollLocked ===
        'true'
      ) {
        return;
      }

      lockedScrollY =
        window.scrollY ||
        document.documentElement.scrollTop ||
        0;

      document.body.dataset.zeyraScrollLocked =
        'true';

      document.body.style.position = 'fixed';
      document.body.style.top = `-${lockedScrollY}px`;
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.width = '100%';
    };

    const unlockPageScroll = () => {
      if (
        document.body.dataset.zeyraScrollLocked !==
        'true'
      ) {
        return;
      }

      document.body.dataset.zeyraScrollLocked =
        'false';

      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.width = '';

      window.scrollTo(0, lockedScrollY);
    };

    const setTriggerState = (expanded) => {
      document
        .querySelectorAll(
          '[data-zeyra-cart-trigger]'
        )
        .forEach((trigger) => {
          trigger.setAttribute(
            'aria-expanded',
            expanded ? 'true' : 'false'
          );
        });
    };

    const openDrawer = (
      shouldFocus = true
    ) => {
      const drawer = getDrawer();

      if (!drawer) {
        return false;
      }

      drawer.classList.add('is-open');

      drawer.setAttribute(
        'aria-hidden',
        'false'
      );

      drawer.removeAttribute('inert');

      document.body.classList.add(
        'zeyra-cart-drawer-open'
      );

      lockPageScroll();

      setTriggerState(true);

      if (shouldFocus) {
        const closeButton =
          drawer.querySelector(
            '[data-zeyra-cart-close]'
          );

        if (closeButton) {
          closeButton.focus({
            preventScroll: true,
          });
        }
      }

      return true;
    };

    const openDrawerSoon = (
      delay = 80
    ) => {
      window.clearTimeout(
        autoOpenTimer
      );

      autoOpenTimer =
        window.setTimeout(() => {
          initCartScopes();

          const drawer =
            getDrawer();

          if (!drawer) {
            return;
          }

          window.requestAnimationFrame(
            () => {
              void drawer.offsetWidth;

              window.requestAnimationFrame(
                () =>
                  openDrawer()
              );
            }
          );
        }, delay);
    };

    const closeDrawer = () => {
      const drawer = getDrawer();

      if (!drawer) {
        return;
      }

      if (
        document.activeElement &&
        drawer.contains(
          document.activeElement
        )
      ) {
        if (
          lastCartTrigger &&
          document.contains(
            lastCartTrigger
          )
        ) {
          lastCartTrigger.focus({
            preventScroll: true,
          });
        } else if (
          typeof document.activeElement
            .blur === 'function'
        ) {
          document.activeElement.blur();
        }
      }

      drawer.classList.remove(
        'is-open'
      );

      drawer.setAttribute(
        'inert',
        ''
      );

      drawer.setAttribute(
        'aria-hidden',
        'true'
      );

      document.body.classList.remove(
        'zeyra-cart-drawer-open'
      );

      unlockPageScroll();

      setTriggerState(false);
    };

    const normalizeUrl = (
      value
    ) => {
      if (!value) {
        return '';
      }

      try {
        const url = new URL(
          value,
          window.location.origin
        );

        url.hash = '';

        return url
          .toString()
          .replace(/\/$/, '');
      } catch (error) {
        return '';
      }
    };

    const isCartHref = (
      href
    ) => {
      const cartUrl =
        normalizeUrl(
          window.zeyraCartParams &&
            window.zeyraCartParams
              .cartUrl
        );

      const normalizedHref =
        normalizeUrl(href);

      if (
        cartUrl &&
        normalizedHref
      ) {
        return (
          normalizedHref ===
          cartUrl
        );
      }

      return /\/cart\/?(?:[?#].*)?$/i.test(
        href || ''
      );
    };

    const getAjaxUrl = (
      endpoint
    ) => {
      const template =
        window.zeyraCartParams &&
        window.zeyraCartParams
          .ajaxUrl;

      if (template) {
        return template.replace(
          '%%endpoint%%',
          encodeURIComponent(
            endpoint
          )
        );
      }

      return `/?wc-ajax=${encodeURIComponent(
        endpoint
      )}`;
    };

    const postCartRequest =
      async (
        endpoint,
        data
      ) => {
        const payload =
          new URLSearchParams();

        if (
          data instanceof
          URLSearchParams
        ) {
          data.forEach(
            (value, key) => {
              payload.append(
                key,
                value
              );
            }
          );
        } else {
          Object.entries(
            data || {}
          ).forEach(
            ([key, value]) => {
              payload.append(
                key,
                value
              );
            }
          );
        }

        debugLog(
          `POST ${endpoint}`,
          Object.fromEntries(
            payload.entries()
          )
        );

        const response =
          await window.fetch(
            getAjaxUrl(
              endpoint
            ),
            {
              method: 'POST',

              credentials:
                'same-origin',

              headers: {
                'Content-Type':
                  'application/x-www-form-urlencoded; charset=UTF-8',
              },

              body:
                payload.toString(),

              cache: 'no-store',
            }
          );

        debugLog(
          `Response ${endpoint}`,
          {
            ok: response.ok,
            status:
              response.status,
            cartHashCookie:
              document.cookie
                .split('; ')
                .find(
                  (cookie) =>
                    cookie.startsWith(
                      'woocommerce_cart_hash='
                    )
                ) || '',
            itemsInCartCookie:
              document.cookie
                .split('; ')
                .find(
                  (cookie) =>
                    cookie.startsWith(
                      'woocommerce_items_in_cart='
                    )
                ) || '',
          }
        );

        if (
          !response.ok
        ) {
          throw new Error(
            `Cart request failed with status ${response.status}.`
          );
        }

        let result;

        try {
          result =
            await response.json();
        } catch (error) {
          throw new Error(
            'Invalid JSON returned by WooCommerce cart request.'
          );
        }

        return result;
      };

    const queueCartOperation = (
      operation
    ) => {
      const pending =
        cartOperationPromise
          .catch(() => {})
          .then(() =>
            cartReadyPromise.catch(
              () => {}
            )
          )
          .then(operation);

      cartOperationPromise =
        pending;

      return pending;
    };

    const replaceFragments = (
      fragments
    ) => {
      if (!fragments) {
        return;
      }

      const currentDrawer =
        getDrawer();

      const drawerWasOpen =
        Boolean(
          currentDrawer &&
          currentDrawer.classList.contains(
            'is-open'
          )
        );

      debugLog(
        'Replacing fragments',
        {
          selectors:
            Object.keys(
              fragments
            ),
        }
      );

      Object.entries(
        fragments
      ).forEach(
        ([
          selector,
          markup,
        ]) => {
          if (
            typeof markup !==
              'string' ||
            !markup.trim()
          ) {
            return;
          }

          document
            .querySelectorAll(
              selector
            )
            .forEach(
              (element) => {
                element.outerHTML =
                  markup;
              }
            );
        }
      );

      initCartScopes();

      if (drawerWasOpen) {
        openDrawer(false);
      }
    };

    const refreshDrawerState =
      async () => {
        const result =
          await postCartRequest(
            'zeyra_get_cart_state',
            {
              security:
                (window.zeyraCartParams &&
                  window
                    .zeyraCartParams
                    .fetchNonce) ||
                '',
            }
          );

        debugLog(
          'Fetched cart state',
          result
        );

        if (
          !result ||
          !result.success ||
          !result.data ||
          !result.data
            .fragments
        ) {
          throw new Error(
            'Invalid cart state response.'
          );
        }

        debugLog(
          'Cart state details',
          {
            cartCount:
              Number(
                result.data
                  .cart_count ||
                  0
              ),

            cartHash:
              result.data
                .cart_hash ||
              '',
          }
        );

        replaceFragments(
          result.data.fragments
        );

        return result;
      };

    const getCartItemKey = (
      input
    ) => {
      const match = (
        input.name || ''
      ).match(
        /^cart\[([^\]]+)\]\[qty\]$/
      );

      return match
        ? match[1]
        : '';
    };

    const submitCartForm = async (
      input
    ) => {
      const cartItemKey =
        getCartItemKey(
          input
        );

      if (
        !cartItemKey ||
        input.dataset
          .zeyraUpdating ===
          'true'
      ) {
        return false;
      }

      input.dataset
        .zeyraUpdating =
        'true';

      debugLog(
        'AJAX cart quantity update',
        {
          cartItemKey,
          quantity:
            input.value ||
            '0',
        }
      );

      try {
        const result =
          await queueCartOperation(
            () =>
              postCartRequest(
                'zeyra_update_cart_item',
                {
                  security:
                    (window.zeyraCartParams &&
                      window
                        .zeyraCartParams
                        .fetchNonce) ||
                    '',
                  cart_item_key:
                    cartItemKey,
                  quantity:
                    input.value ||
                    '0',
                }
              )
          );

        if (
          !result ||
          !result.success ||
          !result.data ||
          !result.data.fragments
        ) {
          throw new Error(
            result &&
              result.data &&
              result.data.message
              ? result.data.message
              : 'Unable to update cart quantity.'
          );
        }

        replaceFragments(
          result.data.fragments
        );
      } catch (error) {
        debugLog(
          'AJAX cart quantity update failed',
          error
        );

        refreshDrawerState().catch(
          (refreshError) =>
            debugLog(
              'Drawer recovery refresh failed',
              refreshError
            )
        );
      } finally {
        input.dataset
          .zeyraUpdating =
          'false';
      }

      return true;
    };

    const initQuantityControls = (
      scope
    ) => {
      if (
        scope.dataset
          .zeyraCartQtyReady ===
        'true'
      ) {
        return;
      }

      scope.dataset
        .zeyraCartQtyReady =
        'true';

      let submitTimer = null;

      const scheduleCartUpdate = (
        input
      ) => {
        window.clearTimeout(
          submitTimer
        );

        submitTimer =
          window.setTimeout(
            () =>
              submitCartForm(
                input
              ),
            450
          );
      };

      scope
        .querySelectorAll(
          '[data-cart-qty-action]'
        )
        .forEach(
          (button) => {
            button.addEventListener(
              'click',
              () => {
                const group =
                  button.closest(
                    '.cart-qty'
                  );

                const input =
                  group
                    ? group.querySelector(
                        'input.qty'
                      )
                    : null;

                if (!input) {
                  return;
                }

                const step =
                  Number(
                    input.getAttribute(
                      'step'
                    ) || 1
                  );

                const min =
                  Number(
                    input.getAttribute(
                      'min'
                    ) || 0
                  );

                const maxAttr =
                  input.getAttribute(
                    'max'
                  );

                const max =
                  maxAttr
                    ? Number(
                        maxAttr
                      )
                    : Infinity;

                const current =
                  Number(
                    input.value ||
                      0
                  );

                const direction =
                  button.dataset
                    .cartQtyAction ===
                  'increase'
                    ? 1
                    : -1;

                input.value =
                  String(
                    Math.min(
                      max,
                      Math.max(
                        min,
                        current +
                          direction *
                            step
                      )
                    )
                  );

                input.dispatchEvent(
                  new Event(
                    'change',
                    {
                      bubbles:
                        true,
                    }
                  )
                );

                scheduleCartUpdate(
                  input
                );
              }
            );
          }
        );

      scope
        .querySelectorAll(
          'input.qty'
        )
        .forEach(
          (input) => {
            input.addEventListener(
              'change',
              () =>
                scheduleCartUpdate(
                  input
                )
            );
          }
        );
    };

    const initCartScopes = () => {
      document
        .querySelectorAll(
          '.zeyra-cart-page, .zeyra-mini-cart'
        )
        .forEach(
          initQuantityControls
        );
    };

    window.zeyraOpenCart =
      openDrawer;

    window.zeyraCloseCart =
      closeDrawer;

    document.addEventListener(
      'click',
      (event) => {
        const closeTrigger =
          event.target.closest(
            '[data-zeyra-cart-close]'
          );
 
        if (closeTrigger) {
          event.preventDefault();

          closeDrawer();

          return;
        }

        const removeTrigger =
          event.target.closest(
            '.cart-remove'
          );

        if (removeTrigger) {
          event.preventDefault();

          const cartItem =
            removeTrigger.closest(
              '.cart-item'
            );

          const quantityInput =
            cartItem
              ? cartItem.querySelector(
                  'input[name^="cart["][name$="[qty]"]'
                )
              : null;

          if (!quantityInput) {
            debugLog(
              'Unable to find cart item for removal'
            );
            return;
          }

          removeTrigger.setAttribute(
            'aria-busy',
            'true'
          );

          quantityInput.value =
            '0';

          submitCartForm(
            quantityInput
          ).finally(() => {
            removeTrigger.removeAttribute(
              'aria-busy'
            );
          });

          return;
        }

        const cartLink =
          event.target.closest(
            'a[href]'
          );

        if (
          cartLink &&
          !cartLink.closest(
            '#zeyra-cart-drawer'
          ) &&
          isCartHref(
            cartLink.getAttribute(
              'href'
            )
          )
        ) {
          event.preventDefault();

          refreshDrawerState()
            .catch(
              (error) =>
                debugLog(
                  'Drawer refresh before cart link open failed',
                  error
                )
            )
            .finally(
              () =>
                openDrawer()
            );

          return;
        }

        const trigger =
          event.target.closest(
            '[data-zeyra-cart-trigger]'
          );

        if (trigger) {
          lastCartTrigger =
            trigger;

          event.preventDefault();

          refreshDrawerState()
            .catch(
              (error) =>
                debugLog(
                  'Drawer refresh before trigger open failed',
                  error
                )
            )
            .finally(
              () =>
                openDrawer()
            );
        }
      }
    );

    document.addEventListener(
      'keydown',
      (event) => {
        if (
          event.key ===
          'Escape'
        ) {
          closeDrawer();
        }
      }
    );

    document.addEventListener(
      'touchmove',
      (event) => {
        const drawer =
          getDrawer();

        if (
          drawer &&
          drawer.classList.contains(
            'is-open'
          ) &&
          !event.target.closest(
            '.cart-drawer'
          )
        ) {
          event.preventDefault();
        }
      },
      {
        passive: false,
      }
    );

    document
      .querySelectorAll(
        'a[href]'
      )
      .forEach(
        (link) => {
          const text = (
            link.textContent ||
            ''
          )
            .trim()
            .toLowerCase();

          const href =
            link.getAttribute(
              'href'
            ) || '';

          if (
            !link.closest(
              '#zeyra-cart-drawer'
            ) &&
            (
              text.startsWith(
                'cart'
              ) ||
              isCartHref(
                href
              )
            )
          ) {
            link.setAttribute(
              'data-zeyra-cart-trigger',
              'true'
            );

            link.setAttribute(
              'aria-controls',
              'zeyra-cart-drawer'
            );

            link.setAttribute(
              'aria-expanded',
              'false'
            );
          }
        }
      );

    document.addEventListener(
      'submit',
      async (event) => {
        const cartUpdateForm =
          event.target.closest(
            'form.woocommerce-cart-form'
          );

        if (cartUpdateForm) {
          event.preventDefault();
          return;
        }

        const form =
          event.target.closest(
            'form.cart'
          );

        if (!form) {
          return;
        }

        const button =
          form.querySelector(
            '.single_add_to_cart_button'
          );

        if (
          !button ||
          button.disabled
        ) {
          return;
        }

        event.preventDefault();

        if (
          button.dataset
            .zeyraAdding ===
          'true'
        ) {
          return;
        }

        button.dataset
          .zeyraAdding =
          'true';

        button.setAttribute(
          'aria-busy',
          'true'
        );

        const data =
          new URLSearchParams();

        new FormData(
          form
        ).forEach(
          (value, key) => {
            if (
              typeof value ===
              'string'
            ) {
              data.append(
                key,
                value
              );
            }
          }
        );

        const addToCartInput =
          form.querySelector(
            '[name="add-to-cart"]'
          );

        const productId =
          data.get(
            'add-to-cart'
          ) ||
          (addToCartInput
            ? addToCartInput.value
            : button.value) ||
          '';

        data.set(
          'product_id',
          productId
        );

        if (
          !data.get(
            'quantity'
          )
        ) {
          data.set(
            'quantity',
            '1'
          );
        }

        data.set(
          'security',
          (window.zeyraCartParams &&
            window
              .zeyraCartParams
              .fetchNonce) ||
            ''
        );

        debugLog(
          'AJAX add to cart',
          Object.fromEntries(
            data.entries()
          )
        );

        try {
          const result =
            await queueCartOperation(
              () =>
                postCartRequest(
                  'zeyra_add_to_cart',
                  data
                )
            );

          if (
            !result ||
            !result.success ||
            !result.data ||
            !result.data
              .fragments
          ) {
            const message =
              result &&
              result.data &&
              result.data.message
                ? result.data.message
                : 'Unable to add product.';

            throw new Error(
              message
            );
          }

          debugLog(
            'AJAX add-to-cart response',
            result.data
          );

          replaceFragments(
            result.data.fragments
          );

          debugLog(
            'Product added',
            {
              cartCount:
                Number(
                  result.data
                    .cart_count ||
                    0
                ),
              cartHash:
                result.data
                  .cart_hash ||
                '',
            }
          );

          openDrawerSoon(0);
        } catch (error) {
          debugLog(
            'AJAX add-to-cart failed; using native form submit',
            error
          );

          try {
            window.sessionStorage.setItem(
              'zeyraOpenCartAfterAdd',
              '1'
            );
          } catch (storageError) {
            debugLog(
              'Unable to store cart-open flag',
              storageError
            );
          }

          HTMLFormElement.prototype.submit.call(
            form
          );
        } finally {
          button.dataset
            .zeyraAdding =
            'false';

          button.removeAttribute(
            'aria-busy'
          );
        }
      }
    );

    /*
     * Normal /cart redirect support.
     */
    const params =
      new URLSearchParams(
        window.location.search
      );

    let shouldOpenAfterLoad =
      params.get(
        'zg-cart'
      ) === '1' ||
      params.get(
        'zg-added'
      ) === '1';

    try {
      if (
        window.sessionStorage.getItem(
          'zeyraOpenCartAfterAdd'
        ) === '1'
      ) {
        shouldOpenAfterLoad =
          true;
      }

      window.sessionStorage.removeItem(
        'zeyraOpenCartAfterAdd'
      );
    } catch (error) {
      debugLog(
        'Unable to read cart-open flag',
        error
      );
    }

    if (shouldOpenAfterLoad) {
      cartReadyPromise =
        refreshDrawerState()
        .catch(
          (error) =>
            debugLog(
              'Drawer refresh after add-to-cart redirect failed',
              error
            )
        )
        .finally(
          () =>
            openDrawerSoon(
              80
            )
        );

      params.delete(
        'zg-cart'
      );

      params.delete(
        'zg-added'
      );

      const query =
        params.toString();

      window.history.replaceState(
        {},
        '',
        `${
          window.location.pathname
        }${
          query
            ? `?${query}`
            : ''
        }${
          window.location.hash
        }`
      );
    } else {
      cartReadyPromise =
        refreshDrawerState().catch(
          (error) =>
            debugLog(
              'Initial drawer refresh failed',
              error
            )
        );
    }

    initCartScopes();

    debugLog(
      'Init cart state',
      {
        location:
          window.location.href,

        hasDrawer:
          Boolean(
            getDrawer()
          ),

        cartHashCookie:
          document.cookie
            .split('; ')
            .find(
              (cookie) =>
                cookie.startsWith(
                  'woocommerce_cart_hash='
                )
            ) || '',

        itemsInCartCookie:
          document.cookie
            .split('; ')
            .find(
              (cookie) =>
                cookie.startsWith(
                  'woocommerce_items_in_cart='
                )
            ) || '',
      }
    );
  };

  if (
    document.readyState ===
    'loading'
  ) {
    document.addEventListener(
      'DOMContentLoaded',
      initZeyraCart
    );
  } else {
    initZeyraCart();
  }
})();
