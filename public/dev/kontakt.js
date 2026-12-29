/* Hinweis für Konten ohne Freigabe, in fünf Sprachen. Wird von der Entwickler-Seite und vom Hub benutzt. */
window.LghKontakt = (function () {
  var MAIL = 'leifps@icloud.com';
  var T = [
    ['de', 'Deutsch', 'Um Spiele im Leif Game Hub zu veröffentlichen, brauchst du eine Freigabe. Bitte melde dich per E-Mail bei'],
    ['en', 'English', 'You need approval to publish games on Leif Game Hub. Please get in touch by email:'],
    ['es', 'Español', 'Para publicar juegos en Leif Game Hub necesitas una autorización. Ponte en contacto por correo electrónico:'],
    ['ja', '日本語', 'Leif Game Hub でゲームを公開するには許可が必要です。次のメールアドレスまでご連絡ください：'],
    ['zh-Hans', '中文', '在 Leif Game Hub 发布游戏需要获得许可。请通过电子邮件联系：']
  ];
  return {
    mail: MAIL,
    html: function () {
      return '<div class="kontakt-sprachen">' + T.map(function (t) {
        return '<p lang="' + t[0] + '"><b>' + t[1] + '</b><br>' + t[2] + ' <a href="mailto:' + MAIL + '">' + MAIL + '</a></p>';
      }).join('') + '</div>';
    }
  };
})();
