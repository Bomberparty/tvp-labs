let graphParams = {
    scale: 1,
    offsetX: 0,
    offsetY: 0,
    width: 400,
    height: 400
};

function getUrlParameter(sParam) {
    var sPageURL = decodeURIComponent(window.location.search.substring(1)),
        sURLVariables = sPageURL.split('&'), sParameterName, i;

    for (i = 0; i < sURLVariables.length; i++) {
        sParameterName = sURLVariables[i].split('=');
        if (sParameterName[0] === sParam) {
            return sParameterName[1] === undefined ? false : sParameterName[1];
        }
    }
}

function initParamsFromURI() {
    const scale = parseFloat(getUrlParameter('scale'));
    const offsetX = parseFloat(getUrlParameter('offsetX'));
    const offsetY = parseFloat(getUrlParameter('offsetY'));

    if (!isNaN(scale)) graphParams.scale = scale;
    if (!isNaN(offsetX)) graphParams.offsetX = offsetX;
    if (!isNaN(offsetY)) graphParams.offsetY = offsetY;
}

function graphFunction(x) {
    return x * Math.cos(1 - x);
}

function drawGraph() {
    const container = document.getElementById('graph-container');
    container.innerHTML = '';
    
    const width = container.offsetWidth;
    const height = container.offsetHeight;
    graphParams.width = width;
    graphParams.height = height;
    
    const centerX = width / 2 + graphParams.offsetX;
    const centerY = height / 2 + graphParams.offsetY;
    const scale = 20 * graphParams.scale;
    
    const xAxis = document.createElement('div');
    xAxis.className = 'axis x-axis';
    xAxis.style.bottom = `${centerY}px`;
    container.appendChild(xAxis);
    
    const yAxis = document.createElement('div');
    yAxis.className = 'axis y-axis';
    yAxis.style.left = `${centerX}px`;
    container.appendChild(yAxis);
    
    const xArrow = document.createElement('div');
    xArrow.className = 'axis-arrow';
    xArrow.textContent = '→';
    xArrow.style.left = `${width - 10}px`;
    xArrow.style.bottom = `${centerY}px`;
    container.appendChild(xArrow);
    
    const yArrow = document.createElement('div');
    yArrow.className = 'axis-arrow';
    yArrow.textContent = '↑';
    yArrow.style.left = `${centerX}px`;
    yArrow.style.top = '10px';
    container.appendChild(yArrow);
    
    const xLabel = document.createElement('div');
    xLabel.className = 'axis-label';
    xLabel.textContent = 'x';
    xLabel.style.left = `${width - 20}px`;
    xLabel.style.bottom = `${centerY + 15}px`;
    container.appendChild(xLabel);
    
    const yLabel = document.createElement('div');
    yLabel.className = 'axis-label';
    yLabel.textContent = 'y';
    yLabel.style.left = `${centerX + 10}px`;
    yLabel.style.top = '10px';
    container.appendChild(yLabel);
    
    for (let i = -10; i <= 10; i++) {
        if (i === 0) continue;
        
        const vLine = document.createElement('div');
        vLine.className = 'grid-line y-grid';
        vLine.style.left = `${centerX + i * scale}px`;
        container.appendChild(vLine);
        
        if (i % 2 === 0) {
            const xTick = document.createElement('div');
            xTick.className = 'axis-label';
            xTick.textContent = i;
            xTick.style.left = `${centerX + i * scale - 5}px`;
            xTick.style.bottom = `${centerY + 15}px`;
            container.appendChild(xTick);
        }
        
        const hLine = document.createElement('div');
        hLine.className = 'grid-line x-grid';
        hLine.style.bottom = `${centerY + i * scale}px`;
        container.appendChild(hLine);
        
        if (i % 2 === 0) {
            const yTick = document.createElement('div');
            yTick.className = 'axis-label';
            yTick.textContent = -i;
            yTick.style.left = `${centerX + 10}px`;
            yTick.style.bottom = `${centerY + i * scale + 5}px`;
            container.appendChild(yTick);
        }
    }
    
    for (let x = -10; x <= 10; x += 0.1) {
        const y = graphFunction(x);
        const pointX = centerX + x * scale;
        const pointY = centerY - y * scale;
        
        if (pointY >= 0 && pointY <= height) {
            const point = document.createElement('div');
            point.className = 'point';
            point.style.left = `${pointX}px`;
            point.style.bottom = `${pointY}px`;
            container.appendChild(point);
        }
    }
}

function updateGraph(factor) {
    graphParams.scale *= factor;
    drawGraph();
    updateURI();
}

function moveGraph(dx, dy) {
    graphParams.offsetX += dx;
    graphParams.offsetY += dy;
    drawGraph();
    updateURI();
}

function updateURI() {
    const params = new URLSearchParams();
    params.set('scale', graphParams.scale.toFixed(2));
    params.set('offsetX', Math.round(graphParams.offsetX));
    params.set('offsetY', Math.round(graphParams.offsetY));
    
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.pushState(null, '', newUrl);
}

const ranks = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];
const suits = ["club", "diamond", "heart", "spade"];

function generateRandomCard() {
    const rank = ranks[Math.floor(Math.random() * ranks.length)];
    const suit = suits[Math.floor(Math.random() * suits.length)];
    return { rank, suit };
}

function isStraight(hand) {
    const rankValues = hand.map(card => {
        const index = ranks.indexOf(card.rank);
        return index === 12 ? [14, 1] : index + 2;
    }).flat();
    
    const uniqueValues = [...new Set(rankValues)];
    
    for (let i = 0; i <= uniqueValues.length - 5; i++) {
        const slice = uniqueValues.slice(i, i + 5).sort((a, b) => a - b);
        if (slice[4] - slice[0] === 4) {
            return true;
        }
    }
    
    const lowStraight = [14, 2, 3, 4, 5];
    if (lowStraight.every(val => uniqueValues.includes(val))) {
        return true;
    }
    
    return false;
}

function displayCards(hand) {
    const container = document.getElementById('cards-container');
    container.innerHTML = '';
    
    hand.forEach(card => {
        const cardElement = document.createElement('div');
        cardElement.className = 'card';
        cardElement.style.backgroundImage = `url('images/40px-Playing_card_${card.suit}_${card.rank}.svg.png')`;
        container.appendChild(cardElement);
    });
}

function generateStraightHand() {
    let hand;
    let attempts = 0;
    const maxAttempts = 100;
    
    do {
        const startRank = Math.floor(Math.random() * (ranks.length - 4));
        
        hand = [];
        for (let i = 0; i < 5; i++) {
            const rank = ranks[startRank + i];
            const suit = suits[Math.floor(Math.random() * suits.length)];
            hand.push({ rank, suit });
        }
        
        for (let i = hand.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [hand[i], hand[j]] = [hand[j], hand[i]];
        }
        
        attempts++;
        if (attempts >= maxAttempts) break;
    } while (!isStraight(hand));
    
    return hand;
}

function generateRandomHand() {
    const hand = [];
    const usedCards = new Set();
    
    while (hand.length < 5) {
        const card = generateRandomCard();
        const cardKey = `${card.rank}-${card.suit}`;
        
        if (!usedCards.has(cardKey)) {
            usedCards.add(cardKey);
            hand.push(card);
        }
    }
    
    displayCards(hand);
    evaluateHand(hand);
}

function evaluateHand(hand) {
    const resultElement = document.getElementById('poker-result');
    
    if (isStraight(hand)) {
        resultElement.textContent = "Комбинация: Стрит (5 карт по порядку)";
        resultElement.style.color = "green";
    } else {
        resultElement.textContent = "Комбинация: Нет игры";
        resultElement.style.color = "red";
    }
}

window.onload = function() {
    initParamsFromURI();
    drawGraph();
    generateRandomHand();
};