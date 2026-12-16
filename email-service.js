/* Envoi d’e-mails avec EmailJS — Comité de la Somme
   Remplir les 3 valeurs ci-dessous. Tant qu’elles sont vides, le site se comporte comme avant.
   Ne JAMAIS mettre ici la « Private Key ». */
const CONFIG = {
  publicKey: '',            // Account → General → Public Key
  serviceId: '',            // Email Services → Service ID
  templateContact: '',      // modèle « nouveau message du site »
};

export const emailActif = type => !!(CONFIG.publicKey && CONFIG.serviceId && CONFIG[type]);

let file = Promise.resolve();   // EmailJS limite à 1 envoi par seconde

export function envoyerEmail(type, params) {
  if (!emailActif(type)) return Promise.reject(new Error('EmailJS non configuré'));
  const envoi = file.then(async () => {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000);
    try {
      const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: stop.signal, keepalive: true,
        body: JSON.stringify({ service_id: CONFIG.serviceId, template_id: CONFIG[type], user_id: CONFIG.publicKey, template_params: params })
      });
      if (!r.ok) throw new Error('EmailJS ' + r.status + ' : ' + await r.text());
    } finally { clearTimeout(t); }
  });
  file = envoi.catch(() => {}).then(() => new Promise(ok => setTimeout(ok, 1100)));
  return envoi;
}
