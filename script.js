const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const spinBtn = document.getElementById('spinBtn');
const resultDiv = document.getElementById('result');
const newItemInput = document.getElementById('newItem');
const addBtn = document.getElementById('addBtn');
const itemList = document.getElementById('itemList');

let items = ['拉麵', '咖哩飯', '漢堡', '壽司', '披薩', '火鍋', '便當', '義大利麵'];
let colors = [];
let currentRotation = 0;
let isSpinning = false;

function getRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

function generateColors() {
    colors = items.map(() => getRandomColor());
}

function drawWheel() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = canvas.width / 2;
    const step = (2 * Math.PI) / items.length;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < items.length; i++) {
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, i * step, (i + 1) * step);
        ctx.fillStyle = colors[i];
        ctx.fill();
        ctx.stroke();

        // Draw text
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(i * step + step / 2);
        ctx.textAlign = "right";
        ctx.fillStyle = "#fff";
        ctx.font = "bold 20px Arial";
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 4;
        ctx.fillText(items[i], radius - 20, 10);
        ctx.restore();
    }
}

function rotateWheel(duration) {
    return new Promise(resolve => {
        const start = performance.now();
        const startRotation = currentRotation;
        // Random extra rotations (5 to 10 full spins) + random landing position
        const totalRotation = 360 * (5 + Math.random() * 5) + Math.random() * 360; 
        
        function animate(time) {
            const elapsed = time - start;
            const progress = Math.min(elapsed / duration, 1);
            
            // Ease out cubic function
            const ease = 1 - Math.pow(1 - progress, 3);
            
            currentRotation = startRotation + totalRotation * ease;
            canvas.style.transform = `rotate(${currentRotation}deg)`;

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                resolve(currentRotation % 360);
            }
        }
        
        requestAnimationFrame(animate);
    });
}

function getResult(finalAngle) {
    // The arrow is at the top (270 degrees or -90 degrees in canvas space, but CSS rotate moves the canvas)
    // CSS rotation rotates clockwise.
    // 0 deg is 3 o'clock in canvas arc.
    // Arrow is at top.
    // We need to calculate which segment is at the top.
    
    // Normalize angle to 0-360
    let normalizedAngle = finalAngle % 360;
    
    // The canvas rotates clockwise.
    // The arrow is fixed at the top.
    // Top is -90 degrees relative to 0 (3 o'clock).
    // So we need to find which segment overlaps with -90deg (or 270deg) after rotation.
    
    // Actually, simpler logic:
    // If we rotate the canvas by R degrees, the segment at angle A (initially) is now at A + R.
    // We want A + R = 270 (top) => A = 270 - R.
    
    const stepDeg = 360 / items.length;
    // Calculate the angle of the pointer relative to the rotated wheel
    // 270 is the top position in degrees (0 is right, 90 is down, 180 is left, 270 is top)
    let pointerAngle = (270 - normalizedAngle) % 360;
    if (pointerAngle < 0) pointerAngle += 360;
    
    const index = Math.floor(pointerAngle / stepDeg);
    return items[index];
}

spinBtn.addEventListener('click', async () => {
    if (isSpinning) return;
    if (items.length === 0) {
        alert("請先加入食物選項！");
        return;
    }
    
    isSpinning = true;
    resultDiv.textContent = "轉動中...";
    spinBtn.disabled = true;
    
    const finalRotation = await rotateWheel(4000);
    const winner = getResult(finalRotation);
    
    resultDiv.textContent = `結果是：${winner}！`;
    isSpinning = false;
    spinBtn.disabled = false;
});

function updateList() {
    itemList.innerHTML = '';
    items.forEach((item, index) => {
        const li = document.createElement('li');
        li.textContent = item;
        const delBtn = document.createElement('button');
        delBtn.textContent = '刪除';
        delBtn.onclick = () => {
            items.splice(index, 1);
            colors.splice(index, 1);
            updateList();
            drawWheel();
        };
        li.appendChild(delBtn);
        itemList.appendChild(li);
    });
}

addBtn.addEventListener('click', () => {
    const text = newItemInput.value.trim();
    if (text) {
        items.push(text);
        colors.push(getRandomColor());
        newItemInput.value = '';
        updateList();
        drawWheel();
    }
});

newItemInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addBtn.click();
    }
});

// Initialize
generateColors();
drawWheel();
updateList();
