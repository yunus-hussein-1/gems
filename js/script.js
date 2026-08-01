// === المتغيرات الأساسية ===
let names = [];
let isSpinning = false;
const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const spinBtn = document.getElementById('spinBtn');
const addBtn = document.getElementById('addBtn');
const clearBtn = document.getElementById('clearBtn');
const sampleBtn = document.getElementById('sampleBtn');
const nameInput = document.getElementById('nameInput');
const namesList = document.getElementById('namesList');
const countSpan = document.getElementById('count');
const resultText = document.getElementById('resultText');

// === الألوان للعجلة ===
const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
    '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
    '#F8B739', '#52B788', '#E63946', '#457B9D',
    '#F4A261', '#2A9D8F', '#E76F51', '#264653'
];

// === رسم العجلة ===
function drawWheel() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (names.length === 0) {
        // رسم عجلة فارغة
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.fillStyle = '#e2e8f0';
        ctx.fill();
        ctx.strokeStyle = '#cbd5e0';
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.fillStyle = '#718096';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('أضف أسماء للبدء', centerX, centerY);
        return;
    }

    const sliceAngle = (2 * Math.PI) / names.length;

    names.forEach((name, index) => {
        const startAngle = index * sliceAngle;
        const endAngle = startAngle + sliceAngle;

        // رسم القسم
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();

        // تلوين القسم
        ctx.fillStyle = colors[index % colors.length];
        ctx.fill();

        // حدود القسم
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();

        // كتابة الاسم
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px Arial';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 4;
        ctx.fillText(name, radius - 20, 6);
        ctx.restore();
    });

    // رسم الدائرة المركزية
    ctx.beginPath();
    ctx.arc(centerX, centerY, 30, 0, 2 * Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#2d3748';
    ctx.lineWidth = 4;
    ctx.stroke();
}

// === تحديث قائمة الأسماء ===
function updateNamesList() {
    namesList.innerHTML = '';
    countSpan.textContent = names.length;

    names.forEach((name, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${index + 1}. ${name}</span>
            <button class="delete-btn" onclick="deleteName(${index})">حذف</button>
        `;
        namesList.appendChild(li);
    });

    drawWheel();
}

// === إضافة اسم ===
function addName() {
    const name = nameInput.value.trim();
    
    if (name === '') {
        alert('الرجاء إدخال اسم!');
        return;
    }

    if (names.length >= 16) {
        alert('الحد الأقصى 16 اسماً!');
        return;
    }

    names.push(name);
    nameInput.value = '';
    updateNamesList();
    nameInput.focus();
}

// === حذف اسم ===
function deleteName(index) {
    names.splice(index, 1);
    updateNamesList();
}

// === مسح الكل ===
function clearAll() {
    if (names.length === 0) return;
    
    if (confirm('هل أنت متأكد من مسح جميع الأسماء؟')) {
        names = [];
        updateNamesList();
        resultText.textContent = 'اضغط على زر الدوران!';
        spinBtn.disabled = true; // تعطيل الزر حتى يتم إضافة أسماء جديدة
    }
}

// === إضافة فواكه كعينة ===
function addSampleFruits() {
    const fruits = ['🍎 تفاح', '🍌 موز', '🍊 برتقال', '🍇 عنب', '🍓 فراولة', '🍉 بطيخ'];
    names = [...fruits];
    updateNamesList();
    spinBtn.disabled = false; // تفعيل الزر لأننا أضفنا أسماء
}

// === تدوير العجلة ===
function spinWheel() {
    if (isSpinning || names.length < 2) {
        if (names.length < 2) {
            alert('يجب إضافة اسمين على الأقل للدوران!');
        }
        return;
    }

    isSpinning = true;
    spinBtn.disabled = true;
    resultText.textContent = '🎲 جاري الدوران...';

    // حساب الدوران العشوائي
    const spins = 5 + Math.random() * 5; // 5-10 دورات
    const extraDegrees = Math.random() * 360;
    const totalDegrees = (spins * 360) + extraDegrees;
    const totalRadians = (totalDegrees * Math.PI) / 180;

    let currentRotation = 0;
    const duration = 5000; // 5 ثواني
    const startTime = performance.now();

    function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // تأثير التباطؤ (easing)
        const easeOut = 1 - Math.pow(1 - progress, 3);
        currentRotation = totalRadians * easeOut;

        canvas.style.transform = `rotate(${currentRotation}rad)`;

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            // تحديد الفائز
            const finalDegrees = (totalDegrees % 360);
            const sliceAngle = 360 / names.length;
            const pointerAngle = (360 - finalDegrees + 270) % 360;
            const winnerIndex = Math.floor(pointerAngle / sliceAngle);
            const winner = names[winnerIndex];

            // إظهار النتيجة
            resultText.textContent = `🎉 الفائز: ${winner} 🎉`;
            
            // تأثير الاحتفال
            celebrateWin();

            // ⭐⭐⭐ التعديل الجديد: حذف الفائز تلقائياً بعد ثانيتين ⭐⭐⭐
            setTimeout(() => {
                // 1. حذف الفائز من المصفوفة
                names.splice(winnerIndex, 1);
                
                // 2. تحديث القائمة ورسم العجلة من جديد
                updateNamesList();

                // 3. التحقق من عدد الأسماء المتبقية
                if (names.length === 0) {
                    resultText.textContent = '🏆 انتهت جميع الأسماء!';
                    spinBtn.disabled = true;
                } else if (names.length === 1) {
                    resultText.textContent = `🏆 الفائز الأخير المتبقي: ${names[0]}`;
                    spinBtn.disabled = true; // لا يمكن التدوير باسم واحد فقط
                } else {
                    // إذا بقي اسمان أو أكثر، نعيد تفعيل الزر للدوران مجدداً
                    isSpinning = false;
                    spinBtn.disabled = false;
                }
            }, 2000); // انتظار ثانيتين ليرى المستخدم الفائز قبل حذفه
        }
    }

    requestAnimationFrame(animate);
}

// === تأثير الاحتفال ===
function celebrateWin() {
    const resultBox = document.getElementById('resultBox');
    resultBox.style.animation = 'pulse 0.5s ease-in-out 3';
    setTimeout(() => {
        resultBox.style.animation = '';
    }, 1500);
}

// === أحداث الأزرار ===
spinBtn.addEventListener('click', spinWheel);
addBtn.addEventListener('click', addName);
clearBtn.addEventListener('click', clearAll);
sampleBtn.addEventListener('click', addSampleFruits);

// === إضافة بالضغط على Enter ===
nameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addName();
    }
});

// === الرسم الأولي ===
drawWheel();