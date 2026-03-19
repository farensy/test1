// ตั้งค่ารหัสผ่านที่นี่
const ADMIN_CREDENTIALS = {
    user: "admin",    // เปลี่ยนเป็นชื่อที่ต้องการ
    pass: "pom1234"   // เปลี่ยนเป็นรหัสที่ต้องการ
};

function checkLogin() {
    const user = document.getElementById("adminUser").value;
    const pass = document.getElementById("adminPass").value;
    const errorMsg = document.getElementById("loginError");

    if (user === ADMIN_CREDENTIALS.user && pass === ADMIN_CREDENTIALS.pass) {
        // ถ้ารหัสถูกต้อง
        document.getElementById("loginOverlay").style.display = "none";
        document.getElementById("adminContent").style.display = "block";
        
        // รันฟังก์ชันโหลดข้อมูลที่มีอยู่เดิม
        if (typeof loadAllData === "function") loadAllData(); 
        
        // (Optional) เก็บสถานะไว้ใน Session ไม่ต้อง Login ซ้ำถ้าแค่ Refresh
        sessionStorage.setItem("isAdminLoggedIn", "true");
    } else {
        errorMsg.style.display = "block";
        // ใส่เอฟเฟกต์สั่นนิดๆ ให้รู้ว่าผิด
        document.querySelector(".login-box").classList.add("shake-animation");
        setTimeout(() => {
            document.querySelector(".login-box").classList.remove("shake-animation");
        }, 500);
    }
}

// ตรวจสอบสถานะการ Login เมื่อเปิดหน้า
window.onload = function() {
    if (sessionStorage.getItem("isAdminLoggedIn") === "true") {
        document.getElementById("loginOverlay").style.display = "none";
        document.getElementById("adminContent").style.display = "block";
        if (typeof loadAllData === "function") loadAllData();
    }
}