import '../../share/theme'
import loadableIcon from '../../background/utils/loadableIcon'
/* Page example
  /tabpages/lazytab/lazytab.html?title=Gmail %E2%80%93 La messagerie avec espace de stockage gratuit de Google&url=https%3A//www.google.com/intl/fr/gmail/about/&favIconUrl=https%3A//www.google.com/gmail/about/images/favicon.ico

*/

let params, url, title, favIconUrl;

if (window.location.search.length) {
  params = new URLSearchParams(window.location.search);
  url = params.get('url') || 'about:blank';
  title = params.get('title') || 'New tab';
  favIconUrl = loadableIcon(params.get('favIconUrl'));

  document.getElementById('title').innerText = title || url;

  if (favIconUrl) {
    document.getElementById('favIconUrl').href = favIconUrl;
  }

  window.onfocus = window.onmousemove = () => window.location.href = url;

}

document.addEventListener("DOMContentLoaded", () => {
  let tab_link = document.getElementById('tab_link');

  if (tab_link) {
    tab_link.innerText = title;
    tab_link.href = url;
  }
});
