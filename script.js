const $ = id => document.getElementById(id);

let repairs = JSON.parse(localStorage.getItem("repairsFinal")) || [];
let editIndex = -1;

/* ---------- EVENT ---------- */
$("saveBtn").addEventListener("click", saveRepair);
$("searchCode").addEventListener("keyup", checkAsset);

/* ---------- UTIL ---------- */
function formatDate(d){
    return d ? new Date(d).toLocaleDateString("th-TH") : "-";
}

/* ---------- SAVE ---------- */
function saveRepair(){
    if(!$("assetCode").value.trim()){
        alert("กรุณากรอกเลขครุภัณฑ์");
        return;
    }

    const item = {
        assetCode: $("assetCode").value.trim(),
        assetName: $("assetName").value,
        repairDate: $("repairDate").value,
        problem: $("problem").value,
        solution: $("solution").value,
        repairer: $("repairer").value,
        repairCost: Number($("repairCost").value||0),
        repairStatus: $("repairStatus").value
    };

    editIndex === -1 ? repairs.push(item) : repairs[editIndex]=item;
    editIndex = -1;

    localStorage.setItem("repairsFinal", JSON.stringify(repairs));
    clearForm();
    render();
    checkAsset();
}

/* ---------- RENDER ---------- */
function render(){
    $("list").innerHTML="";
    repairs.forEach((r,i)=>{
        const cls =
            r.repairStatus==="ซ่อมแล้ว"?"done":
            r.repairStatus==="กำลังซ่อม"?"fixing":"cancel";

        const finish =
            r.repairStatus==="กำลังซ่อม"
            ? `<input type="checkbox" onchange="markDone(${i})">`
            : "✔️";

        $("list").innerHTML+=`
        <tr>
            <td>${r.assetCode}</td>
            <td>${r.assetName}</td>
            <td>${formatDate(r.repairDate)}</td>
            <td>${r.problem}</td>
            <td>${r.solution}</td>
            <td>${r.repairer}</td>
            <td>${r.repairCost.toLocaleString()}</td>
            <td><span class="badge ${cls}">${r.repairStatus}</span></td>
            <td>${finish}</td>
            <td class="actions">
                <button onclick="editRepair(${i})">✏️</button>
                <button onclick="deleteRepair(${i})">🗑</button>
            </td>
        </tr>`;
    });
}

/* ---------- MARK DONE ---------- */
function markDone(i){
    if(confirm("ยืนยันว่าซ่อมเสร็จแล้ว?")){
        repairs[i].repairStatus="ซ่อมแล้ว";
        localStorage.setItem("repairsFinal",JSON.stringify(repairs));
        render();checkAsset();
    }
}

/* ---------- EDIT / DELETE ---------- */
function editRepair(i){
    const r=repairs[i];
    $("assetCode").value=r.assetCode;
    $("assetName").value=r.assetName;
    $("repairDate").value=r.repairDate;
    $("problem").value=r.problem;
    $("solution").value=r.solution;
    $("repairer").value=r.repairer;
    $("repairCost").value=r.repairCost;
    $("repairStatus").value=r.repairStatus;
    editIndex=i;
}

function deleteRepair(i){
    if(confirm("ลบรายการนี้หรือไม่?")){
        repairs.splice(i,1);
        localStorage.setItem("repairsFinal",JSON.stringify(repairs));
        render();checkAsset();
    }
}

/* ---------- CHECK ASSET ---------- */
function checkAsset(){
    const code=$("searchCode").value.trim();
    if(!code){$("checkResult").innerHTML="";return;}

    const found=repairs.filter(r=>r.assetCode===code);
    if(!found.length){
        $("checkResult").innerHTML=`<div class="result-box no">❌ ไม่พบประวัติ</div>`;
    }else{
        const last=found[found.length-1];
        let h="<ul>";
        found.forEach((r,i)=>{
            h+=`<li>ครั้งที่ ${i+1} : ${formatDate(r.repairDate)} (${r.repairStatus})</li>`;
        });
        h+="</ul>";

        $("checkResult").innerHTML=`
        <div class="result-box yes">
        ✅ พบ ${found.length} ครั้ง<br>
        ชื่อ: <b>${last.assetName}</b><br>
        วันที่ซ่อมล่าสุด: <b>${formatDate(last.repairDate)}</b><br>
        สถานะล่าสุด: <b>${last.repairStatus}</b>
        ${h}
        </div>`;
    }
}

/* ---------- CLEAR ---------- */
function clearForm(){
    document.querySelectorAll("input,textarea").forEach(e=>e.value="");
    $("repairStatus").value="กำลังซ่อม";
}

/* ---------- INIT ---------- */
render();
