let cardsData = null;
let selectedTheme = null;

const themeButtonsContainer = document.getElementById('themeButtons');
const drawButton = document.getElementById('drawButton');
const resultSection = document.getElementById('resultSection');
const resetTitle = document.getElementById('resetTitle');
const themeSection = document.getElementById('themeSection');
const drawSection = document.querySelector('.draw-section');
const cardBackContainer = document.getElementById('cardBackContainer');

const abGuide = document.createElement('p');
abGuide.id = 'abGuide';
abGuide.className = 'ab-guide';
abGuide.textContent = '心の中でAとBを決めてからカードを引いてください（正位置ならA、逆位置ならBを示します）';
abGuide.style.display = 'none';
if (themeSection) {
  themeSection.appendChild(abGuide);
}

async function loadData() {
  try {
    const response = await fetch('cards.json');
    cardsData = await response.json();
    createThemeButtons();
  } catch (error) {
    console.error('データの読み込みに失敗しました:', error);
  }
}

function createThemeButtons() {
  Object.entries(cardsData.themes).forEach(([key, label]) => {
    const btn = document.createElement('button');
    btn.className = 'theme-btn';
    btn.textContent = label;
    btn.dataset.theme = key;
    btn.addEventListener('click', () => selectTheme(key, btn));
    themeButtonsContainer.appendChild(btn);
  });

  const yesnoBtn = document.createElement('button');
  yesnoBtn.className = 'theme-btn';
  yesnoBtn.textContent = 'Yes / No';
  yesnoBtn.dataset.theme = 'yesno';
  yesnoBtn.addEventListener('click', () => selectTheme('yesno', yesnoBtn));
  themeButtonsContainer.appendChild(yesnoBtn);

  const abBtn = document.createElement('button');
  abBtn.className = 'theme-btn';
  abBtn.textContent = 'A or B';
  abBtn.dataset.theme = 'ab';
  abBtn.addEventListener('click', () => selectTheme('ab', abBtn));
  themeButtonsContainer.appendChild(abBtn);
}

function selectTheme(themeKey, button) {
  selectedTheme = themeKey;
  document.querySelectorAll('#themeButtons .theme-btn').forEach(b => b.classList.remove('active'));
  button.classList.add('active');
  drawButton.disabled = false;
  abGuide.style.display = (themeKey === 'ab') ? 'block' : 'none';
}

function resetToInitial() {
  selectedTheme = null;
  document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
  drawButton.disabled = true;
  abGuide.style.display = 'none';
  resultSection.style.display = 'none';
  resultSection.innerHTML = '';
  themeSection.style.display = 'block';
  drawSection.style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function getThemeLabel(themeKey) {
  if (themeKey === 'yesno') return 'Yes / No';
  if (themeKey === 'ab') return 'A or B';
  return cardsData.themes[themeKey];
}

function drawCard() {
  if (!selectedTheme) return;

  if (themeSection) themeSection.style.display = 'none';
  if (drawSection) drawSection.style.display = 'none';
  resultSection.style.display = 'block';
  resultSection.innerHTML = '<div class="loading">カードを読んでいます...</div>';

  setTimeout(() => {
    const randomIndex = Math.floor(Math.random() * cardsData.cards.length);
    const card = cardsData.cards[randomIndex];
    const isReversed = Math.random() < 0.5;
    const themeLabel = getThemeLabel(selectedTheme);

    resultSection.innerHTML = `
      <div class="card-container">
        <img src="images/${card.image}" alt="${card.name}" class="card-image ${isReversed ? 'reversed' : ''}">
        <div class="position-badge">${isReversed ? '逆位置' : '正位置'}</div>
      </div>
      <div class="card-info">
        <h2>${card.name}</h2>
        <p class="card-en">${card.name_en}</p>
        <p class="card-keywords">${card.keywords[isReversed ? 'reversed' : 'upright']}</p>
        <div class="interpretation">
          <h3>${themeLabel}</h3>
          <p>${card.interpretations[selectedTheme][isReversed ? 'reversed' : 'upright']}</p>
        </div>
      </div>
      <button id="redrawButton" class="draw-btn secondary">最初に戻る</button>
    `;

    document.getElementById('redrawButton').addEventListener('click', resetToInitial);
  }, 2000);
}

if (drawButton) drawButton.addEventListener('click', drawCard);
if (cardBackContainer) {
  cardBackContainer.addEventListener('click', () => {
    if (!drawButton.disabled) {
      drawCard();
    }
  });
}
if (resetTitle) resetTitle.addEventListener('click', resetToInitial);

loadData();
