const canvas = document.getElementById('vexCanvas');
const ctx = canvas.getContext('2d');

let car = { x: 130, y: 250, angle: -90 }; 
let isPenDown = false; 
let linesHistory = []; 
let score = 100;

function drawGrid() {
    ctx.strokeStyle = "#2c2c35";
    ctx.lineWidth = 1;
    for(let i=0; i<canvas.width; i+=40) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
    }
}

function resetPlayground() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();
    car = { x: 130, y: 250, angle: -90 }; 
    isPenDown = false;
    linesHistory = [];
    drawCar(car.x, car.y, car.angle);
}

function drawCar(x, y, angleDegrees) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angleDegrees * Math.PI) / 180);

    ctx.fillStyle = "#111";
    ctx.fillRect(-19, -10, 4, 9);
    ctx.fillRect(15, -10, 4, 9);
    ctx.fillRect(-19, 8, 4, 9);
    ctx.fillRect(15, 8, 4, 9);

    ctx.fillStyle = "#f1c40f"; 
    ctx.fillRect(-15, -15, 30, 32);
    ctx.strokeStyle = "#d4ac0d";
    ctx.lineWidth = 2;
    ctx.strokeRect(-15, -15, 30, 32);

    ctx.fillStyle = "#34495e";
    ctx.fillRect(-15, -15, 30, 8);

    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(-9, -15, 3, 0, 2*Math.PI); ctx.fill(); 
    ctx.beginPath(); ctx.arc(9, -15, 3, 0, 2*Math.PI); ctx.fill();  

    ctx.fillStyle = "#000";
    ctx.beginPath(); ctx.arc(-9, -16, 1.2, 0, 2*Math.PI); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -16, 1.2, 0, 2*Math.PI); ctx.fill();

    if(isPenDown) {
        ctx.fillStyle = "#2ecc71"; 
        ctx.beginPath(); ctx.arc(0, 0, 5, 0, 2*Math.PI); ctx.fill();
    } else {
        ctx.fillStyle = "#e74c3c"; 
        ctx.beginPath(); ctx.arc(0, 0, 4, 0, 2*Math.PI); ctx.fill();
    }

    ctx.restore();
}

function redrawStoredLines() {
    ctx.strokeStyle = "#00ffcc";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    linesHistory.forEach(line => {
        ctx.beginPath();
        ctx.moveTo(line.x1, line.y1);
        ctx.lineTo(line.x2, line.y2);
        ctx.stroke();
    });
}

const dragBlocks = document.querySelectorAll('.blocks-palette .block');
const dropZone = document.getElementById('drop-zone');
const placeholder = document.getElementById('placeholder');
let draggedBlock = null;

dragBlocks.forEach(block => {
    block.addEventListener('dragstart', () => draggedBlock = block);
});

dropZone.addEventListener('dragover', (e) => e.preventDefault());

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    if (draggedBlock) {
        placeholder.style.display = 'none';
        let newBlock = draggedBlock.cloneNode(true);
        newBlock.removeAttribute('draggable');
        
        newBlock.addEventListener('click', () => {
            newBlock.remove();
            if(dropZone.querySelectorAll('.block').length === 0) placeholder.style.display = 'block';
        });
        
        dropZone.appendChild(newBlock);
    }
});

function saveStudentName() {
    const name = document.getElementById('student_name').value.trim();
    if(name === "") alert("الرجاء إدخل اسمك أولاً!");
    else alert("مرحباً بك يا بطل: " + name + ". رتب اللبنات الآن لتتحكم بالقلم والسيارة!");
}

function showVexHint() {
    score -= 15;
    document.getElementById('hint-text').innerText = "💡 تلميح: الترتيب الصحيح هو: أنزل القلم أولاً، ثم كرر (تحرك للأمام ثم انعطف يميناً) 4 مرات، وفي النهاية ضع لبنة ارفع القلم!";
}

function compileAndRun() {
    const name = document.getElementById('student_name').value.trim();
    if(name === "") { alert("الرجاء تسجيل اسمك قبل تشغيل الروبوت!"); return; }

    const compiledBlocks = dropZone.querySelectorAll('.block');
    if(compiledBlocks.length === 0) { alert("منطقة الكود فارغة! رتب خطواتك أولاً."); return; }

    resetPlayground();
    document.getElementById('status-display').innerText = "🤖 الروبوت يقرأ اللبنات وينفذ المهام...";
    document.getElementById('status-display').style.color = "#f1c40f";

    let blockIndex = 0;

    let interval = setInterval(() => {
        if (blockIndex < compiledBlocks.length) {
            let currentBlock = compiledBlocks[blockIndex];
            let action = currentBlock.getAttribute('data-action');
            let val = parseInt(currentBlock.getAttribute('data-val'));

            if (action === 'pendown') {
                isPenDown = true;
            } 
            else if (action === 'penup') {
                isPenDown = false;
            } 
            else if (action === 'forward') {
                let rad = (car.angle * Math.PI) / 180;
                let oldX = car.x;
                let oldY = car.y;
                
                car.x += val * Math.cos(rad);
                car.y += val * Math.sin(rad);
                
                if (isPenDown) {
                    linesHistory.push({ x1: oldX, y1: oldY, x2: car.x, y2: car.y });
                }
            } 
            else if (action === 'turn') {
                car.angle += val;
            }

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            drawGrid();
            redrawStoredLines(); 
            drawCar(car.x, car.y, car.angle);

            blockIndex++;
        } else {
            clearInterval(interval);
            checkVexResult(name, compiledBlocks);
        }
    }, 700); 
}

function checkVexResult(studentName, blocks) {
    let hasPenDownFirst = false;
    let hasPenUpLast = false;
    let forwardCount = 0;
    let turnCount = 0;
    
    blocks.forEach((block, index) => {
        let action = block.getAttribute('data-action');
        let val = parseInt(block.getAttribute('data-val'));
        
        if (index === 0 && action === 'pendown') hasPenDownFirst = true;
        if (index === blocks.length - 1 && action === 'penup') hasPenUpLast = true;
        
        if (action === 'forward' && val === 100) forwardCount++;
        if (action === 'turn' && val === 90) turnCount++;
    });

    const display = document.getElementById('status-display');
    
    if (hasPenDownFirst && hasPenUpLast && forwardCount === 4 && turnCount === 4) {
        display.innerText = `🎉 عبقري يا ${studentName}! لقد نجحت في إنزال القلم ورسم مربع كامل ثم رفع القلم بنجاح 100%!`;
        display.style.color = "#27ae60";
    } else if (!hasPenDownFirst) {
        display.innerText = `⚠️ يا ${studentName}، السيارة تحركت على شكل مربع، ولكن لم يظهر خط لأنك نسيت إدراج لبنة "أنزل القلم" في البداية!`;
        display.style.color = "#e67e22";
    } else if (!hasPenUpLast && forwardCount === 4) {
        display.innerText = `✅ رسمت المربع يا ${studentName}، ولكن من ممارسات البرمجة السليمة في VEX إنهاء الكود بلبنة "ارفع القلم".`;
        display.style.color = "#f1c40f";
    } else {
        if(score < 0) score = 0;
        display.innerText = `❌ الكود لم يرسم مربعاً صحيحاً. تأكد من إدراج 4 أضلاع و4 زوايا قائمة بالترتيب الصحيح. نقاطك: ${score}`;
        display.style.color = "#e74c3c";
    }
}

function resetGame() {
    document.getElementById('student_name').value = "";
    dropZone.querySelectorAll('.block').forEach(b => b.remove());
    placeholder.style.display = 'block';
    document.getElementById('hint-text').innerText = "";
    document.getElementById('status-display').innerText = "الروبوت بانتظار تركيب الكود وتشغيله...";
    document.getElementById('status-display').style.color = "#27ae60";
    resetPlayground();
}

resetPlayground();
