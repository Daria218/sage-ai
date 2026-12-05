const React = require("react");
const { renderToString } = require("react-dom/server");
const Layout = require("./components/Layout");

/* Рендер сторінки на сервері */
function renderPage(Page, layoutProps, pageProps) {
  return "<!DOCTYPE html>" + renderToString(
    <Layout {...layoutProps}>
      <Page {...pageProps} />
    </Layout>
  );
}

module.exports = { renderPage };
