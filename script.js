const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");

menuButton.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navLinks.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  }
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
document.querySelector("#year").textContent = new Date().getFullYear();

const ethMintFrame = document.querySelector(".eth-mint-widget iframe");

if (ethMintFrame) {
  const ethMintWidget = ethMintFrame.closest(".eth-mint-widget");
  const ethCardInfo = ethMintFrame.closest(".card-info");
  const cardLinks = ethCardInfo.querySelector(".card-links");
  const baseFrameHeight = parseFloat(getComputedStyle(ethMintFrame).height);
  const baseCardInfoHeight = parseFloat(getComputedStyle(ethCardInfo).height);
  const cardInfoPaddingBottom = parseFloat(getComputedStyle(ethCardInfo).paddingBottom);
  const cardLinksHeight = cardLinks.getBoundingClientRect().height;
  let observedDocument;
  let resizeScheduled = false;

  const resizeEthMintWidget = () => {
    const iframeDocument = ethMintFrame.contentDocument;

    if (!iframeDocument || !iframeDocument.body) return;

    const walletChooser = iframeDocument.querySelector(".wallet-adapter-modal-wrapper");
    const mintWidget = iframeDocument.querySelector(".mint-widget");
    const widgetHeight = mintWidget ? mintWidget.getBoundingClientRect().height : 0;
    const chooserHeight = walletChooser ? walletChooser.scrollHeight + 32 : 0;
    const frameHeight = Math.max(baseFrameHeight, Math.ceil(widgetHeight + 12), Math.ceil(chooserHeight));
    ethMintFrame.style.height = `${frameHeight}px`;
    ethMintWidget.style.height = `${frameHeight}px`;

    const widgetTop = ethMintWidget.getBoundingClientRect().top - ethCardInfo.getBoundingClientRect().top;
    const cardInfoHeight = Math.max(
      baseCardInfoHeight,
      Math.ceil(widgetTop + frameHeight + cardInfoPaddingBottom + cardLinksHeight + 12)
    );
    ethCardInfo.style.height = cardInfoHeight === baseCardInfoHeight ? "" : `${cardInfoHeight}px`;
  };

  const scheduleResize = () => {
    if (resizeScheduled) return;
    resizeScheduled = true;

    requestAnimationFrame(() => {
      resizeScheduled = false;
      resizeEthMintWidget();
    });
  };

  const observeEthMintDocument = () => {
    const iframeDocument = ethMintFrame.contentDocument;

    if (!iframeDocument || !iframeDocument.body || iframeDocument === observedDocument) return;
    observedDocument = iframeDocument;

    new MutationObserver(scheduleResize).observe(iframeDocument.body, {
      attributes: true,
      characterData: true,
      childList: true,
      subtree: true,
    });
    iframeDocument.defaultView.addEventListener("resize", scheduleResize);
    scheduleResize();
  };

  ethMintFrame.addEventListener("load", observeEthMintDocument);
  observeEthMintDocument();
}
