// البحث والتصفية: المتغيرات والدوال والحلقات والأحداث وDOM.
let search = document.getElementById("search");
let category = document.getElementById("category");
let cards = document.querySelectorAll(".filter-item");

function filterItems() {
    let word = search.value.trim().toLowerCase();
    let selected = category.value;
    let total = 0;
    for (let i = 0; i < cards.length; i++) {
        let matchesWord = cards[i].textContent.toLowerCase().includes(word);
        let matchesCategory = selected === "all" || cards[i].dataset.category === selected;
        cards[i].hidden = !(matchesWord && matchesCategory);
        if (!cards[i].hidden) total++;
    }
    document.getElementById("count").textContent = "عدد النتائج: " + total;
    document.getElementById("empty").hidden = total !== 0;
}

if (search && category) {
    let params = new URLSearchParams(window.location.search);
    search.value = params.get("search") || "";
    let group = params.get("category");
    if (group) {
        category.value = group;
        if (category.value === "") category.value = "all";
    }
    search.addEventListener("input", filterItems);
    category.addEventListener("change", filterItems);
    document.getElementById("reset").addEventListener("click", function () {
        search.value = "";
        category.value = "all";
        filterItems();
    });
    filterItems();
}

// قائمة الهاتف.
let menuButton = document.getElementById("menu-toggle");
let mainNav = document.getElementById("main-nav");
menuButton.addEventListener("click", function () {
    let opened = mainNav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(opened));
});

// التاريخ المحلي دون مشكلة فرق التوقيت.
function todayDate() {
    let now = new Date();
    let year = now.getFullYear();
    let month = String(now.getMonth() + 1).padStart(2, "0");
    let day = String(now.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
}

function commonErrors(name, email) {
    let errors = {};
    if (name.trim().length < 3 || name.trim().length > 100)
        errors.name = "أدخل اسماً من 3 إلى 100 حرف.";
    if (email.trim().length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
        errors.email = "أدخل بريداً إلكترونياً صحيحاً.";
    return errors;
}

function reservationErrors(values) {
    let errors = commonErrors(values.name, values.email);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date) || values.date < todayDate())
        errors.date = "اختر تاريخ اليوم أو تاريخاً مستقبلياً.";
    if (!/^\d{2}:\d{2}$/.test(values.time) || values.time < "10:00" || values.time > "21:00")
        errors.time = "اختر وقتاً بين 10:00 و21:00.";
    if (values.date === todayDate() && !errors.time) {
        let now = new Date();
        let currentTime = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
        if (values.time < currentTime) errors.time = "اختر وقتاً لم يمر بعد.";
    }
    let guests = Number(values.guests);
    if (!Number.isInteger(guests) || guests < 1 || guests > 12)
        errors.guests = "أدخل عدداً صحيحاً من 1 إلى 12.";
    return errors;
}

function contactErrors(values) {
    let errors = commonErrors(values.name, values.email);
    if (!["استفسار", "اقتراح", "طلب معلومات"].includes(values.subject))
        errors.subject = "اختر موضوع الرسالة.";
    if (values.message.trim().length < 5 || values.message.trim().length > 500)
        errors.message = "اكتب رسالة من 5 إلى 500 حرف.";
    return errors;
}

// ربط النموذج بالتحقق وإظهار الأخطاء بجانب الحقول.
function setupForm(form, fields, validate, successText) {
    let status = form.querySelector(".form-status");
    form.addEventListener("input", function () {
        status.hidden = true;
    });
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        status.hidden = true;
        let values = {};
        for (let i = 0; i < fields.length; i++) {
            let field = document.getElementById(fields[i]);
            values[fields[i]] = field.value.trim();
            field.removeAttribute("aria-invalid");
            document.getElementById(fields[i] + "-error").textContent = "";
        }
        let errors = validate(values);
        // نستفيد أيضاً من خصائص التحقق الأصلية في HTML5.
        for (let i = 0; i < fields.length; i++) {
            let key = fields[i];
            if (!errors[key] && !document.getElementById(key).validity.valid) {
                errors[key] = "يرجى إدخال قيمة صحيحة.";
            }
        }
        let invalid = Object.keys(errors);
        if (invalid.length > 0) {
            for (let i = 0; i < invalid.length; i++) {
                let field = invalid[i];
                document.getElementById(field).setAttribute("aria-invalid", "true");
                document.getElementById(field + "-error").textContent = errors[field];
            }
            document.getElementById(invalid[0]).focus();
            return;
        }
        form.reset();
        status.textContent = successText;
        status.hidden = false;
    });
}

let reservation = document.getElementById("reservation-form");
if (reservation) {
    document.getElementById("date").min = todayDate();
    setupForm(reservation, ["name", "email", "date", "time", "guests"], reservationErrors,
        "تم التحقق من بيانات الحجز بنجاح. هذا حجز تدريبي ولم يُرسل إلى المطعم.");
}
let contact = document.getElementById("contact-form");
if (contact) {
    setupForm(contact, ["name", "email", "subject", "message"], contactErrors,
        "تم التحقق من الرسالة بنجاح. هذا نموذج تدريبي ولم تُرسل الرسالة إلى أي جهة.");
}
