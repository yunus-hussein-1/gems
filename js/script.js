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

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();

        ctx.fillStyle = colors[index % colors.length];
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2; // قللنا السمك قليلاً ليتناسب مع الأقسام الكثيرة
        ctx.stroke();

        // كتابة الاسم (حجم خط ديناميكي حسب عدد الأسماء)
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#ffffff';
        
        // إذا كان عدد الأسماء كبيراً، نصغر الخط ونقربه للحافة لمنع التداخل
        if (names.length > 30) {
            ctx.font = 'bold 11px Arial';
            ctx.fillText(name, radius - 5, 4);
        } else {
            ctx.font = 'bold 16px Arial';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
            ctx.shadowBlur = 4;
            ctx.fillText(name, radius - 15, 5);
        }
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

    // تم رفع الحد الأقصى إلى 60 لاستيعاب الـ 50 نبات وإمكانية الإضافة
    if (names.length >= 60) {
        alert('الحد الأقصى 60 اسماً!');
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
        spinBtn.disabled = true;
    }
}

// === إضافة 50 نبات كعينة (التعديل الجديد) ===
function addSamplePlants() {
    const plants = [
        'ورد', 'ياسمين', 'ريحان', 'نعناع', 'زعتر',
        'بابونج', 'خزامى', 'صبار', 'بلوط', 'زيتون',
        'نخيل', 'جميز', 'سرو', 'أرز', 'صنوبر',
        'خروب', 'تين', 'رمان', 'لوز', 'جوز',
        'كرمة', 'قطن', 'قصب', 'حناء', 'كافور',
        'مر', 'زنجبيل', 'كركم', 'هيل', 'قرفة',
        'قرنفل', 'جوزة الطيب', 'شاي', 'قهوة', 'كاكاو',
        'فانيليا', 'إكليل الجبل', 'مردقوش', 'شمر', 'ينسون',
        'حبة البركة', 'زعفران', 'لافندر', 'أكاسيا', 'بونساي',
        'فيكس', 'دراقينا', 'سحلب', 'خبيزة', 'خطمية'
    ];
    
    names = [...plants];
    updateNamesList();
    spinBtn.disabled = false;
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

    const spins = 5 + Math.random() * 5; 
    const extraDegrees = Math.random() * 360;
    const totalDegrees = (spins * 360) + extraDegrees;
    const totalRadians = (totalDegrees * Math.PI) / 180;

    let currentRotation = 0;
    const duration = 5000; 
    const startTime = performance.now();

    function animate(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const easeOut = 1 - Math.pow(1 - progress, 3);
        currentRotation = totalRadians * easeOut;

        canvas.style.transform = `rotate(${currentRotation}rad)`;

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            const finalDegrees = (totalDegrees % 360);
            const sliceAngle = 360 / names.length;
            const pointerAngle = (360 - finalDegrees + 270) % 360;
            const winnerIndex = Math.floor(pointerAngle / sliceAngle);
            const winner = names[winnerIndex];

            resultText.textContent = `🎉 الفائز: ${winner} 🎉`;
            celebrateWin();

            // حذف الفائز تلقائياً بعد ثانيتين
            setTimeout(() => {
                names.splice(winnerIndex, 1);
                updateNamesList();

                if (names.length === 0) {
                    resultText.textContent = '🏆 انتهت جميع الأسماء!';
                    spinBtn.disabled = true;
                } else if (names.length === 1) {
                    resultText.textContent = `🏆 الفائز الأخير المتبقي: ${names[0]}`;
                    spinBtn.disabled = true;
                } else {
                    isSpinning = false;
                    spinBtn.disabled = false;
                }
            }, 2000);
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
sampleBtn.addEventListener('click', addSamplePlants); // تم تغيير الاسم هنا ليطابق الدالة الجديدة

// === إضافة بالضغط على Enter ===
nameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addName();
    }
});

// === الرسم الأولي ===
drawWheel();