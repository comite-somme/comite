/* Onglet « Points 2027 » : affiche points-2027.pdf dans la page (ordinateur et téléphone) */
(function () {
  const PDF = 'points-2027.pdf';
  const LIB = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  const autres = window.renderTable;
  let vue = null;

  function chargerLib() {
    if (window.pdfjsLib) return Promise.resolve();
    return new Promise((ok, ko) => {
      const s = document.createElement('script');
      s.src = LIB + 'pdf.min.js';
      s.onload = ok;
      s.onerror = () => { s.remove(); ko(); };
      document.head.appendChild(s);
    });
  }

  function creerVue() {
    const bloc = document.createElement('div');
    bloc.style.padding = '0.75rem';
    bloc.innerHTML =
      '<p style="margin:0 0 .75rem"><a href="' + PDF + '" target="_blank" rel="noopener" style="font-weight:700;color:#0a2342">Ouvrir ou télécharger le PDF</a></p>' +
      '<p role="status">Chargement du document…</p>';
    const etat = bloc.querySelector('[role="status"]');

    chargerLib().then(async () => {
      pdfjsLib.GlobalWorkerOptions.workerSrc = LIB + 'pdf.worker.min.js';
      const doc = await pdfjsLib.getDocument({ url: PDF, isEvalSupported: false }).promise;
      for (let n = 1; n <= doc.numPages; n++) {
        const page = await doc.getPage(n);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.style.cssText = 'display:block;width:100%;max-width:800px;height:auto;margin:0 auto .75rem;border:1px solid #ddd';
        canvas.setAttribute('role', 'img');
        canvas.setAttribute('aria-label', 'Ranking 2027, page ' + n + ' sur ' + doc.numPages);
        bloc.appendChild(canvas);
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
      }
      etat.remove();
    }).catch(() => {
      etat.textContent = "Le document ne s'affiche pas ici. Utilisez le lien ci-dessus.";
      vue = null; /* nouvel essai au prochain clic */
    });
    return bloc;
  }

  window.renderTable = function () {
    if (activeTab !== 'pts2027') return autres();
    document.getElementById('controls-players').style.display = 'none';
    document.getElementById('result-count').textContent = '';
    vue = vue || creerVue();
    document.getElementById('table-container').replaceChildren(vue);
  };
})();
