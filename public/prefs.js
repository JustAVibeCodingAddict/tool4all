// Letra maior (botão A+). Fica só neste aparelho (localStorage), nunca sai dele.
try { if (localStorage.getItem('al-grande')) document.documentElement.classList.add('grande'); } catch (e) {}
