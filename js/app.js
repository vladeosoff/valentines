window.addEventListener('DOMContentLoaded', () => {

    const screens = {
        1: document.getElementById('screen1'),
        2: document.getElementById('screen2'),
        3: document.getElementById('screen3'),
        4: document.getElementById('screen4')
    };

    function showScreen(num) {
        Object.values(screens).forEach(s => s.classList.remove('active'));
        screens[num].classList.add('active');
        if (num === 2) initMemoryGrid();   // перезапуск игры при показе
        if (num === 3) resetReasons();      // сброс открытых причин
    }

    document.getElementById('startGameBtn').addEventListener('click', () => showScreen(2));
    document.getElementById('toFinalBtn').addEventListener('click', () => showScreen(4));
    document.getElementById('restartBtn1').addEventListener('click', () => showScreen(1));

    // ---------- ИГРА ПАМЯТЬ ----------
    const movesSpan = document.getElementById('movesDisplay');
    const memoryGrid = document.getElementById('memoryGrid');
    const resetBtn = document.getElementById('resetMemoryBtn');
    const memoryStatus = document.getElementById('memoryStatus');

    let cards = [];
    let flippedIndices = [];
    let matchedPairs = 0;
    let moves = 0;
    let lockBoard = false;

    const initialIcons = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼']; // 8 пар
    let gameIcons = [];

    function shuffleArray(arr) {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    function initGameIcons() {
        // пары
        let doubled = [...initialIcons, ...initialIcons];
        gameIcons = shuffleArray(doubled);
    }
    initGameIcons();

    function updateMoves() {
        movesSpan.textContent = `Ходы: ${moves}`;
    }
    function checkGameComplete() {
        if (matchedPairs === initialIcons.length) {
            memoryStatus.innerHTML = '🎉 Все пары найдены! Сюрприз ждёт ➔';
            // Разблокируем переход (экран 3)
            setTimeout(() => {
                if (screens[2].classList.contains('active')) {
                    showScreen(3);
                }
            }, 1500);
        } else {
            memoryStatus.innerHTML = matchedPairs + ' из ' + initialIcons.length + ' пар';
        }
    }

    function handleCardClick(index) {
        if (lockBoard) return;
        if (cards[index].classList.contains('flipped') || cards[index].classList.contains('matched')) return;

        cards[index].classList.add('flipped');
        cards[index].textContent = gameIcons[index];
        flippedIndices.push(index);

        if (flippedIndices.length === 2) {
            moves++;
            updateMoves();
            lockBoard = true;

            const idx1 = flippedIndices[0];
            const idx2 = flippedIndices[1];

            if (gameIcons[idx1] === gameIcons[idx2]) {
                // совпадение
                cards[idx1].classList.add('matched');
                cards[idx2].classList.add('matched');
                cards[idx1].classList.remove('flipped');
                cards[idx2].classList.remove('flipped');
                matchedPairs++;
                checkGameComplete();
                flippedIndices = [];
                lockBoard = false;
            } else {
                // не совпало
                setTimeout(() => {
                    cards[idx1].classList.remove('flipped');
                    cards[idx2].classList.remove('flipped');
                    cards[idx1].textContent = '❤️';
                    cards[idx2].textContent = '❤️';
                    flippedIndices = [];
                    lockBoard = false;
                }, 600);
            }
        }
    }

    function resetMemoryGame() {
        initGameIcons();
        matchedPairs = 0;
        moves = 0;
        flippedIndices = [];
        lockBoard = false;
        updateMoves();
        renderMemoryGrid();
        memoryStatus.innerHTML = '0 из ' + initialIcons.length + ' пар';
    }

    function renderMemoryGrid() {
        memoryGrid.innerHTML = '';
        cards = [];
        for (let i = 0; i < gameIcons.length; i++) {
            const card = document.createElement('div');
            card.className = 'memory-card';
            card.dataset.index = i;
            card.textContent = '❤️'; // рубашка
            card.addEventListener('click', () => handleCardClick(i));
            memoryGrid.appendChild(card);
            cards.push(card);
        }
    }

    resetBtn.addEventListener('click', resetMemoryGame);

    // особый вызов при показе экрана 2
    function initMemoryGrid() {
        resetMemoryGame();
    }

    // ---------- ЭКРАН ПРИЧИНЫ ----------
    const reasonsPreview = document.getElementById('reasonPreview');
    const reasonsContainer = document.getElementById('reasonsContainer');
    // базовые причины
    const reasonsList = [
        'Твоя преданность',
        'Твоя нежность',
        'Твой юмор',
        'Твоя красота',
        'Твоё сердце'
    ];

    // описание причин
    const customReasonText = [
        'Ты всегда рядом, и это бесценно',
        'Каждый твой взгляд согревает мне душу',
        'Я смеюсь с тобой как никто другой',
        'Она сводит меня с ума каждый день',
        'Оно самое доброе и чистое'
    ]


    function resetReasons() {
        // отрисуем кнопки
        reasonsContainer.innerHTML = '';
        reasonsList.forEach((reason, idx) => {
            const item = document.createElement('div');
            item.className = 'reason-item';
            item.innerHTML = `<span>${reason}</span><button class="reason-heart" data-reason="${idx}">❤️</button>`;
            reasonsContainer.appendChild(item);
        });

        // preview текст по умолчанию
        reasonsPreview.innerHTML = '✨ нажми причину сверху ✨';

        // добавим обработчики на кнопки-сердечки
        document.querySelectorAll('.reason-heart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const reasonText = btn.getAttribute('data-reason');
                const displayText = customReasonText[reasonText];
                reasonsPreview.innerHTML = `💖 ${displayText} 💖`;
                // маленькая анимация
                reasonsPreview.style.transform = 'scale(1.02)';
                setTimeout(() => reasonsPreview.style.transform = 'scale(1)', 300);
            });
        });
    }

    // инициализация причин
    resetReasons();

    // Кнопка сброса в конце (также возврат на первый экран)
    document.getElementById('restartBtn1').addEventListener('click', () => {
        resetMemoryGame(); // на всякий случай
        showScreen(1);
    });

    // дополнительно: при загрузке первый экран
    // но если захочешь переиграть с экрана 3/4:
    const resetMemoryBtn2 = document.getElementById('resetMemoryBtn');

    // предусмотрим скрытую кнопку возврата из экрана 3 (добавим снизу)
    const backToGameBtn = document.createElement('button');
    backToGameBtn.className = 'secondary-btn';
    backToGameBtn.textContent = '← К игре';
    backToGameBtn.style.marginTop = '6px';
    backToGameBtn.addEventListener('click', () => showScreen(2));
    document.getElementById('screen3').appendChild(backToGameBtn);

    // также для экрана 4 можно добавить возврат к игре
    const backToGameBtn4 = document.createElement('button');
    backToGameBtn4.className = 'secondary-btn';
    backToGameBtn4.textContent = '← К игре';
    backToGameBtn4.addEventListener('click', () => showScreen(2));
    document.getElementById('screen4').querySelector('.footer-buttons').appendChild(backToGameBtn4);

    // стартовое состояние
    showScreen(1);
});
