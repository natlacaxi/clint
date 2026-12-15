/* Langues : Français, English, Italiano, Deutsch, Español, Русский (réglage synchronisé via Firebase) */
const LANGS = { fr: "Français", en: "English", it: "Italiano", de: "Deutsch", es: "Español", ru: "Русский" };
const LOCS = { fr: "fr-FR", en: "en-GB", it: "it-IT", de: "de-DE", es: "es-ES", ru: "ru-RU" };
let LANG = "fr";
try { const s = JSON.parse(localStorage.getItem("talco.settings") || "{}").lang || localStorage.getItem("talco.lang") || (navigator.language || "fr").slice(0, 2); if (LANGS[s]) LANG = s; } catch {}
const LOC = LOCS[LANG];
const IDX = { en: 0, it: 1, de: 2, es: 3, ru: 4 };
/* clé = texte français ; valeurs = [en, it, de, es, ru] */
const DICT = {
"Dossiers":["Folders","Cartelle","Ordner","Carpetas","Папки"],
"Dossier":["Folder","Cartella","Ordner","Carpeta","Папка"],
"Modifier":["Edit","Modifica","Bearbeiten","Editar","Изменить"],
"Terminé":["Done","Fine","Fertig","Hecho","Готово"],
"Réglages":["Settings","Impostazioni","Einstellungen","Ajustes","Настройки"],
"Mon compte":["My account","Il mio account","Mein Konto","Mi cuenta","Мой аккаунт"],
"Sélectionner":["Select","Seleziona","Auswählen","Seleccionar","Выбрать"],
"Tout sélectionner":["Select all","Seleziona tutto","Alle auswählen","Seleccionar todo","Выбрать все"],
"Tout désélectionner":["Deselect all","Deseleziona tutto","Alle abwählen","Deseleccionar todo","Снять выбор"],
"Rechercher":["Search","Cerca","Suchen","Buscar","Поиск"],
"Nouvelle note":["New note","Nuova nota","Neue Notiz","Nueva nota","Новая заметка"],
"Toutes les notes":["All notes","Tutte le note","Alle Notizen","Todas las notas","Все заметки"],
"Enregistrer":["Save","Salva","Speichern","Guardar","Сохранить"],
"Enregistré":["Saved","Salvato","Gespeichert","Guardado","Сохранено"],
"Enregistrement…":["Saving…","Salvataggio…","Speichern…","Guardando…","Сохранение…"],
"Synchronisé":["Synced","Sincronizzato","Synchronisiert","Sincronizado","Синхронизировано"],
"Hors ligne":["Offline","Offline","Offline","Sin conexión","Не в сети"],
"Hors ligne · en attente":["Offline · pending","Offline · in attesa","Offline · wartend","Sin conexión · pendiente","Не в сети · ожидание"],
"Erreur de synchronisation":["Sync error","Errore di sincronizzazione","Synchronisierungsfehler","Error de sincronización","Ошибка синхронизации"],
"Épinglées":["Pinned","Fissate","Angeheftet","Fijadas","Закреплённые"],
"Aujourd'hui":["Today","Oggi","Heute","Hoy","Сегодня"],
"Hier":["Yesterday","Ieri","Gestern","Ayer","Вчера"],
"Supprimer":["Delete","Elimina","Löschen","Eliminar","Удалить"],
"Annuler":["Cancel","Annulla","Abbrechen","Cancelar","Отмена"],
"Fermer":["Close","Chiudi","Schließen","Cerrar","Закрыть"],
"Apparence":["Appearance","Aspetto","Darstellung","Apariencia","Оформление"],
"Thème":["Theme","Tema","Design","Tema","Тема"],
"Automatique":["Automatic","Automatico","Automatisch","Automático","Авто"],
"Clair":["Light","Chiaro","Hell","Claro","Светлая"],
"Sombre":["Dark","Scuro","Dunkel","Oscuro","Тёмная"],
"Effet verre":["Glass effect","Effetto vetro","Glaseffekt","Efecto cristal","Эффект стекла"],
"Transparence":["Transparency","Trasparenza","Transparenz","Transparencia","Прозрачность"],
"Flou":["Blur","Sfocatura","Unschärfe","Desenfoque","Размытие"],
"Animations":["Animations","Animazioni","Animationen","Animaciones","Анимации"],
"Police":["Font","Carattere","Schriftart","Fuente","Шрифт"],
"Taille du texte":["Text size","Dimensione testo","Textgröße","Tamaño del texto","Размер текста"],
"Trier par":["Sort by","Ordina per","Sortieren nach","Ordenar por","Сортировка"],
"Synchronisation":["Sync","Sincronizzazione","Synchronisierung","Sincronización","Синхронизация"],
"Se connecter":["Sign in","Accedi","Anmelden","Iniciar sesión","Войти"],
"Créer un compte":["Create account","Crea account","Konto erstellen","Crear cuenta","Создать аккаунт"],
"Créer mon compte":["Create my account","Crea il mio account","Mein Konto erstellen","Crear mi cuenta","Создать мой аккаунт"],
"Se déconnecter":["Sign out","Esci","Abmelden","Cerrar sesión","Выйти"],
"Épingler la note":["Pin note","Fissa nota","Notiz anheften","Fijar nota","Закрепить"],
"Détacher":["Unpin","Sblocca","Lösen","Desfijar","Открепить"],
"Déplacer vers un dossier":["Move to folder","Sposta in cartella","In Ordner verschieben","Mover a carpeta","В папку"],
"Étiquettes":["Tags","Tag","Tags","Etiquetas","Теги"],
"Copier la note":["Copy note","Copia nota","Notiz kopieren","Copiar nota","Копировать"],
"Supprimer la note":["Delete note","Elimina nota","Notiz löschen","Eliminar nota","Удалить заметку"],
"Nouveau dossier":["New folder","Nuova cartella","Neuer Ordner","Nueva carpeta","Новая папка"],
"Renommer":["Rename","Rinomina","Umbenennen","Renombrar","Переименовать"],
"Aucune note":["No notes","Nessuna nota","Keine Notizen","Sin notas","Нет заметок"],
"Aucun résultat":["No results","Nessun risultato","Keine Ergebnisse","Sin resultados","Ничего не найдено"],
"Installer l'application":["Install app","Installa l'app","App installieren","Instalar la app","Установить приложение"],
"Installer l'app":["Install app","Installa l'app","App installieren","Instalar la app","Установить"],
"Rétablir les réglages par défaut":["Reset to defaults","Ripristina predefiniti","Auf Standard zurücksetzen","Restablecer valores","Сбросить настройки"],
"Notes masquées":["Hidden notes","Note nascoste","Versteckte Notizen","Notas ocultas","Скрытые заметки"],
"Masquer la note":["Hide note","Nascondi nota","Notiz verstecken","Ocultar nota","Скрыть заметку"],
"Ne plus masquer":["Unhide","Mostra","Einblenden","Mostrar","Показать"],
"Note masquée":["Note hidden","Nota nascosta","Notiz versteckt","Nota oculta","Заметка скрыта"],
"Notes affichées":["Notes unhidden","Note mostrate","Notizen eingeblendet","Notas mostradas","Заметки показаны"],
"Saisis ton code":["Enter your passcode","Inserisci il codice","Code eingeben","Introduce tu código","Введите код"],
"Crée ton code":["Create your passcode","Crea il codice","Code erstellen","Crea tu código","Создайте код"],
"Confirme ton code":["Confirm your passcode","Conferma il codice","Code bestätigen","Confirma tu código","Подтвердите код"],
"Code incorrect":["Wrong passcode","Codice errato","Falscher Code","Código incorrecto","Неверный код"],
"Premier code":["First code","Primo codice","Erster Code","Primer código","Первый код"],
"Deuxième code":["Second code","Secondo codice","Zweiter Code","Segundo código","Второй код"],
"Un ou plusieurs codes erronés":["One or more codes are wrong","Uno o più codici errati","Ein oder mehrere Codes sind falsch","Uno o más códigos incorrectos","Один или несколько кодов неверны"],
"Stockage":["Storage","Archiviazione","Speicher","Almacenamiento","Хранилище"],
"Taille totale des notes":["Total size of notes","Dimensione totale delle note","Gesamtgröße der Notizen","Tamaño total de las notas","Общий размер заметок"],
"Deuxième code incorrect":["Second code wrong","Secondo codice errato","Zweiter Code falsch","Segundo código incorrecto","Второй код неверный"],
"Double authentification":["Two-step passcode","Doppia autenticazione","Zwei-Schritt-Code","Doble autenticación","Двойная проверка"],
"Vérification…":["Checking…","Verifica…","Prüfung…","Verificando…","Проверка…"],
"Les codes ne correspondent pas":["Codes don't match","I codici non corrispondono","Codes stimmen nicht überein","Los códigos no coinciden","Коды не совпадают"],
"Trop d'essais. Réessaie dans":["Too many attempts. Try again in","Troppi tentativi. Riprova tra","Zu viele Versuche. Erneut in","Demasiados intentos. Reintenta en","Слишком много попыток. Повторите через"],
"essais restants":["attempts left","tentativi rimasti","Versuche übrig","intentos restantes","осталось попыток"],
"Activer les notes masquées":["Enable hidden notes","Attiva note nascoste","Versteckte Notizen aktivieren","Activar notas ocultas","Включить скрытые заметки"],
"Longueur du code":["Passcode length","Lunghezza codice","Code-Länge","Longitud del código","Длина кода"],
"chiffres":["digits","cifre","Ziffern","dígitos","цифры"],
"Changer le code":["Change passcode","Cambia codice","Code ändern","Cambiar código","Сменить код"],
"Si tu oublies ce code, tes notes masquées sont définitivement perdues. Elles sont chiffrées avec lui : personne ne peut les récupérer, pas même nous.":["If you forget this passcode, your hidden notes are lost forever. They are encrypted with it: nobody can recover them, not even us.","Se dimentichi questo codice, le note nascoste andranno perse per sempre. Sono cifrate con esso: nessuno può recuperarle, nemmeno noi.","Wenn du diesen Code vergisst, sind deine versteckten Notizen für immer verloren. Sie sind damit verschlüsselt: niemand kann sie wiederherstellen, auch wir nicht.","Si olvidas este código, tus notas ocultas se pierden para siempre. Están cifradas con él: nadie puede recuperarlas, ni siquiera nosotros.","Если вы забудете этот код, скрытые заметки будут потеряны навсегда. Они зашифрованы им: никто не сможет их восстановить, даже мы."],
"J'ai compris, continuer":["I understand, continue","Ho capito, continua","Verstanden, weiter","Entendido, continuar","Понятно, продолжить"],
"Langue":["Language","Lingua","Sprache","Idioma","Язык"],
"Règles d'utilisation et cookies":["Terms of use & cookies","Regole d'uso e cookie","Nutzungsregeln & Cookies","Normas de uso y cookies","Правила и cookie"],
"Accepter et continuer":["Accept and continue","Accetta e continua","Akzeptieren und weiter","Aceptar y continuar","Принять и продолжить"],
"Refuser":["Decline","Rifiuta","Ablehnen","Rechazar","Отклонить"],
"Accès bloqué":["Access blocked","Accesso bloccato","Zugriff gesperrt","Acceso bloqueado","Доступ заблокирован"],
"Pour utiliser TalcoCloud, tu dois accepter les règles d'utilisation et les cookies.":["To use TalcoCloud you must accept the terms of use and cookies.","Per usare TalcoCloud devi accettare le regole d'uso e i cookie.","Um TalcoCloud zu nutzen, musst du die Nutzungsregeln und Cookies akzeptieren.","Para usar TalcoCloud debes aceptar las normas de uso y las cookies.","Чтобы пользоваться TalcoCloud, примите правила и cookie."],
"Modifier mon choix":["Change my choice","Modifica la scelta","Auswahl ändern","Cambiar mi elección","Изменить выбор"],
"Retirer mon consentement":["Withdraw consent","Revoca il consenso","Zustimmung widerrufen","Retirar consentimiento","Отозвать согласие"],
"Tu as accepté ces règles":["You accepted these rules","Hai accettato queste regole","Du hast diese Regeln akzeptiert","Has aceptado estas normas","Вы приняли эти правила"]
};
const fmtSize = (b) => { const u = LANG === "fr" ? ["o", "Ko", "Mo"] : LANG === "ru" ? ["Б", "КБ", "МБ"] : ["B", "KB", "MB"], f = (x, d) => x.toLocaleString(LOCS[LANG], { maximumFractionDigits: d });
  return b < 1024 ? b + " " + u[0] : b < 1048576 ? f(b / 1024, 1) + " " + u[1] : f(b / 1048576, 2) + " " + u[2]; };
const T = (s) => { const r = DICT[s]; return LANG === "fr" || !r ? s : (r[IDX[LANG]] || s); };
document.documentElement.lang = LANG;
/* Traduit le HTML statique (textes + placeholder / aria-label / title) */
(function trStatic(){
  if (LANG === "fr") return;
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());){ const k = n.nodeValue.trim(); if (k && DICT[k] && !/^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentNode.tagName)) n.nodeValue = n.nodeValue.replace(k, T(k)); }
  document.querySelectorAll("[placeholder],[aria-label],[title]").forEach((e) => ["placeholder", "aria-label", "title"].forEach((a) => { const v = e.getAttribute(a); if (v && DICT[v]) e.setAttribute(a, T(v)); }));
})();
