import Link from "next/link";

interface InnerFooterProps {
  hideLogoSlot?: boolean;
}

export function InnerFooter({ hideLogoSlot = false }: InnerFooterProps) {
  return (
    <footer className="zg-inner-footer" aria-label="Footer">
      <div className="zg-inner-footer__inner">
        <Link className="zg-inner-footer__brand" href="/" aria-label="Zeyra Glow home">
          <div
            className={`zg-inner-footer__logo-wrap${hideLogoSlot ? " zg-shop-footer-logo" : ""
              }`}
            style={hideLogoSlot ? { visibility: "hidden" } : undefined}
          >
            <img
              className="zg-inner-footer__logo"
              src="/sites/zeyraglow/media/site-logo-black.svg"
              alt="Zeyra Glow"
            />
          </div>
          <p className="zg-body zg-inner-footer__copy-desktop">
            &copy; Zeyra Glow, All rights reserved
          </p>
        </Link>

        <div className="zg-inner-footer__cols">
          <div className="zg-inner-footer__row">
            <div className="zg-inner-footer__list">
              <Link
                className="zg-body zg-inner-footer__link"
                href="/product/glow-nila-body-scrub"
              >
                Glow Nila Body Scrub
              </Link>
              <Link
                className="zg-body zg-inner-footer__link"
                href="/product/glow-nila-body-cream"
              >
                Glow Nila Body Cream
              </Link>
              <Link
                className="zg-body zg-inner-footer__link"
                href="/product/glow-nila-powder"
              >
                Glow Nila Powder
              </Link>
              <Link
                className="zg-body zg-inner-footer__link"
                href="/product/signature-bag"
              >
                The Zeyra Ritual Bag
              </Link>
            </div>
            <h4 className="zg-body zg-inner-footer__label">Products</h4>
          </div>

          <div className="zg-inner-footer__row">
            <div className="zg-inner-footer__list zg-inner-footer__list--pages">
              <div className="zg-inner-footer__group">
                <Link className="zg-body zg-inner-footer__link" href="/">
                  Home
                </Link>
                <Link
                  className="zg-body zg-inner-footer__link"
                  href="/our-story"
                >
                  Our story
                </Link>
                <Link className="zg-body zg-inner-footer__link" href="/shop">
                  Shop
                </Link>
              </div>
              <div className="zg-inner-footer__group">
                <Link
                  className="zg-body zg-inner-footer__link"
                  href="/legal?tab=shipping"
                >
                  Shipping &amp; returns
                </Link>
                <Link
                  className="zg-body zg-inner-footer__link"
                  href="/legal?tab=privacy"
                >
                  Privacy policy
                </Link>
                <Link
                  className="zg-body zg-inner-footer__link"
                  href="/legal?tab=terms"
                >
                  Terms &amp; conditions
                </Link>
              </div>
            </div>
            <h4 className="zg-body zg-inner-footer__label">Pages</h4>
          </div>

          <div className="zg-inner-footer__row">
            <div className="zg-inner-footer__list">
              <a
                className="zg-body zg-inner-footer__link"
                href="tel:+971556222014"
              >
                +971 50 512 7936
              </a>
              <a
                className="zg-body zg-inner-footer__link"
                href="mailto:enquiries@zeyraglow.com"
              >
                enquiries@zeyraglow.com
              </a>
              <a
                className="zg-body zg-inner-footer__link"
                href="https://www.instagram.com/zeyraglow/"
                target="_blank"
                rel="noopener noreferrer"
              >
                @zeyraglow
              </a>
            </div>
            <div className="zg-inner-footer__contacts-desktop">
              <p className="zg-body zg-inner-footer__label">Phone</p>
              <p className="zg-body zg-inner-footer__label">Email</p>
              <p className="zg-body zg-inner-footer__label">Instagram</p>
            </div>
            <h4 className="zg-body zg-inner-footer__contacts-mobile">
              Contacts
            </h4>
          </div>

          <div className="zg-inner-footer__copy-mobile-row">
            <p className="zg-body">
              &copy; Zeyra Glow, <br />
              All rights reserved
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
