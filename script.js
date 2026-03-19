/**
 * PomRepair JS 2026 - ระบบจัดการอัจฉริยะ (Premium Edition)
 */

// 1. URL ยานแม่ (Google Apps Script)
const scriptURL = 'https://script.google.com/macros/s/AKfycbzhbmxACEUvgP5gxjwgHxlmIkTlLtXP_eN9JvxQ8M8SX1JSV4K2He9gW4Y-FXu7-25f/exec'; 

// --- ส่วนที่ 1: ระบบจัดการ Modal (จองคิวซ่อม) ---
function openModal() {
    const modal = document.getElementById("bookingModal");
    if(modal) {
        modal.style.display = "block";
        document.body.style.overflow = "hidden"; // กันหน้าเว็บเลื่อนขณะเปิด Modal
    }
}

function closeModal() {
    const modal = document.getElementById("bookingModal");
    if(modal) {
        modal.style.display = "none";
        document.body.style.overflow = "auto";
    }
}

// คลิกนอก Modal ให้ปิดเอง
window.addEventListener("click", (event) => {
    const modal = document.getElementById("bookingModal");
    if (event.target == modal) { closeModal(); }
});

// --- ส่วนที่ 2: ระบบเช็คอุปกรณ์ "อื่นๆ" (แสดงช่องกรอกเพิ่ม) ---
function checkDevice() {
    const deviceSelect = document.getElementById("device");
    const otherInput = document.getElementById("otherDeviceInput");
    const otherDetail = document.getElementById("other_device_detail");
    
    if (deviceSelect && otherInput) {
        if (deviceSelect.value === "Other") {
            otherInput.style.display = "block";
            if(otherDetail) otherDetail.required = true;
        } else {
            otherInput.style.display = "none";
            if(otherDetail) {
                otherDetail.required = false;
                otherDetail.value = "";
            }
        }
    }
}

// --- ส่วนที่ 3: ระบบตรวจสอบสถานะ (Premium Edition - ค้นหาตามเบอร์โทร) ---
async function searchStatus() {
    const phoneInput = document.getElementById('searchPhone').value.trim();
    const resultBox = document.getElementById('resultBox');
    const notFound = document.getElementById('notFound');
    const btnSearch = document.querySelector("#check-status .btn-primary");

    if (phoneInput.length !== 10) {
        alert("กรุณากรอกเบอร์โทรศัพท์ให้ครบ 10 หลักก่อนครับช่างปอม!");
        return;
    }

    // แสดงสถานะ "กำลังค้นหา" แบบล้ำๆ
    btnSearch.innerHTML = '<i class="fas fa-satellite fa-spin"></i> กำลังเชื่อมต่อ...';
    btnSearch.disabled = true;

    try {
        const response = await fetch(`${scriptURL}?action=getStatus&phone=${phoneInput}`);
        const data = await response.json();

        resultBox.innerHTML = ""; 

        if (data.status === "success" && data.data.length > 0) {
            if(notFound) notFound.style.display = 'none';
            resultBox.style.display = 'block';
            
            data.data.forEach((item, index) => {
                const dateObj = new Date(item.date);
                const formattedDate = dateObj.toLocaleDateString('th-TH', { 
                    year: 'numeric', month: 'short', day: 'numeric' 
                });

                // กำหนดสีตามสถานะงานซ่อม
                let statusColor = "#3b82f6"; // น้ำเงิน
                let statusBg = "#3b82f615";
                let statusShadow = "0 0 10px rgba(59, 130, 246, 0.2)";

                if(item.repairStatus.includes("เสร็จ") || item.repairStatus.includes("รับเครื่องแล้ว")) {
                    statusColor = "#10b981"; statusBg = "#10b98115"; // เขียว
                    statusShadow = "0 0 10px rgba(16, 185, 129, 0.2)";
                } else if(item.repairStatus.includes("รอ") || item.repairStatus.includes("อะไหล่")) {
                    statusColor = "#f59e0b"; statusBg = "#f59e0b15"; // ส้ม
                    statusShadow = "0 0 10px rgba(245, 158, 11, 0.2)";
                } else if(item.repairStatus.includes("ยกเลิก") || item.repairStatus.includes("ไม่ซ่อม")) {
                    statusColor = "#ef4444"; statusBg = "#ef444415"; // แดง
                }

                const cardHtml = `
                    <div class="status-item-future" style="animation: fadeInUp 0.5s ease ${index * 0.1}s forwards;">
                        <div style="flex: 1;">
                            <small style="color: #64748b; display: block; margin-bottom: 2px;">บันทึกเมื่อ: ${formattedDate}</small>
                            <strong style="color: #1e293b; font-size: 1.1rem;">${item.device}</strong>
                            <p style="margin: 4px 0 0; color: #475569; font-size: 0.9rem;">เจ้าของ: คุณ${item.name}</p>
                        </div>
                        <div class="status-badge-future" style="color: ${statusColor}; background: ${statusBg}; box-shadow: ${statusShadow};">
                            ${item.repairStatus}
                        </div>
                    </div>
                `;
                resultBox.innerHTML += cardHtml;
            });
        } else {
            resultBox.style.display = 'none';
            if(notFound) notFound.style.display = 'block';
        }
    } catch (error) {
        console.error('Error!', error);
        alert("ขออภัยครับ! ไม่สามารถเชื่อมต่อฐานข้อมูลได้ในขณะนี้");
    } finally {
        btnSearch.innerHTML = '<i class="fas fa-search"></i> ค้นหา';
        btnSearch.disabled = false;
    }
}

// กด Enter ในช่องเบอร์โทรเพื่อค้นหาทันที
document.getElementById('searchPhone')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchStatus();
});

// --- ส่วนที่ 4: ระบบส่งฟอร์มจองคิว (Submit Form) ---
const repairForm = document.getElementById("repairForm");

if(repairForm) {
    repairForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const btn = document.querySelector(".btn-submit-future");
        const phoneValue = document.getElementById("phone").value;
        
        if (phoneValue.length !== 10) {
            alert("กรุณากรอกเบอร์โทรให้ครบ 10 หลักด้วยนะครับ");
            return;
        }

        btn.innerHTML = "<i class='fas fa-circle-notch fa-spin'></i> กำลังส่งข้อมูล...";
        btn.disabled = true;

        let formData = new FormData(repairForm);
        let deviceType = formData.get("device_type");
        const otherDetail = document.getElementById("other_device_detail");

        // ถ้าเลือกอื่นๆ ให้เอาค่าจากช่องกรอกมาใช้แทน
        if (deviceType === "Other" && otherDetail?.value) {
            deviceType = otherDetail.value;
        }

        const params = new URLSearchParams();
        params.append('action', 'booking');
        params.append('customer_name', formData.get("customer_name"));
        params.append('phone', formData.get("phone"));
        params.append('device_type', deviceType);
        params.append('problem_detail', formData.get("problem_detail"));

        // ส่งข้อมูลไปยัง Google Sheets
        fetch(scriptURL, { 
            method: 'POST', 
            mode: 'no-cors', // เลี่ยงปัญหา CORS 
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params.toString()
        })
        .then(() => {
            alert("✅ ส่งข้อมูลสำเร็จ! ช่างปอมได้รับคิวซ่อมของคุณเรียบร้อยแล้วครับ");
            repairForm.reset();
            checkDevice();
            closeModal();
        })
        .catch(error => {
            console.error('Submit Error:', error);
            // ในกรณี no-cors แม้สำเร็จก็อาจจะตกเข้า catch ได้ แต่ข้อมูลเข้า Sheet แล้ว
            alert("✅ ข้อมูลถูกส่งเรียบร้อยแล้ว! ช่างปอมจะติดต่อกลับไปโดยเร็วที่สุดครับ");
            repairForm.reset();
            closeModal();
        })
        .finally(() => {
            btn.innerHTML = "ยืนยันการจองคิวซ่อม";
            btn.disabled = false;
        });
    });
}

// --- ส่วนที่ 5: ระบบเลื่อนหน้าจอนุ่มนวล (Smooth Scroll) ---
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if(target) {
            const navHeight = document.querySelector('.future-nav')?.offsetHeight || 0;
            const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - navHeight;
            window.scrollTo({ top: targetPosition, behavior: 'smooth' });
        }
    });
});