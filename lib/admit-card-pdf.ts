import type { jsPDF as JsPDFType } from "jspdf";

/* ========================= INTERFACES ========================= */

export interface AdmitStudent {
  _id: string;
  studentId: string;
  admissionId?: string;
  studentNameEn: string;
  studentNameBn?: string;
  dob?: string;
  fatherName?: string;
  motherName?: string;
  guardianPhone?: string;
  admissionClass?: string;
  department?: string;
  studentPhoto?: string;
  rollNo?: string;
  section?: string;
}

export interface AdmitRoutineItem {
  admissionClass: string;
  subject: string;
  subjectBn?: string;
  examDate: string;
  startTime: string;
  endTime: string;
  room?: string;
  note?: string;
}

export interface AdmitExam {
  _id: string;
  examName: string;
  examNameBn?: string;
  session: string;
  startDate?: string;
  endDate?: string;
  routine: AdmitRoutineItem[];
  instructions?: string[];
}

/* ========================= CONSTANTS ========================= */

const GREEN = "#006B3F";
const RED = "#C91F2B";
const LIME = "#8BCB3A";
const BORDER = "#CFE1D7";
const TEXT = "#17251F";
const MUTED = "#5F6B64";

const PAGE_WIDTH = 794;
const CANVAS_SCALE = 2;

const LOGO_PATH = "/Images/logoalmuhib.png";

const SCHOOL_NAME_BN = "দারুল আবরার মডেল মাদরাসা";
const SCHOOL_NAME_EN = "DARUL ABRAR MODEL MADRASA";

const PDF_DATE = () =>
  new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

/* ========================= HELPERS ========================= */

const DEPARTMENT_LABELS: Record<string, string> = {
  noorani: "নূরানী",
  hifz: "হিফজ",
  kitab: "কিতাব",
};

const escapeHtml = (value: unknown): string =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const normalizeClass = (value?: string): string =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/^class[\s-]*/i, "")
    .replace(/^শ্রেণি[\s:-]*/i, "")
    .replace(/\s+/g, " ");

function formatDate(value?: string): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

const departmentLabel = (value?: string): string => {
  if (!value) return "—";

  return DEPARTMENT_LABELS[value.toLowerCase()] || value;
};

async function imageToBase64(url?: string): Promise<string> {
  if (!url) return "";

  if (url.startsWith("data:")) return url;

  try {
    const response = await fetch(url, {
      mode: "cors",
      cache: "no-store",
    });

    if (!response.ok) return "";

    const blob = await response.blob();

    return await new Promise<string>((resolve) => {
      const reader = new FileReader();

      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => resolve("");

      reader.readAsDataURL(blob);
    });
  } catch {
    return "";
  }
}

function getStudentRoutine(
  student: AdmitStudent,
  exam: AdmitExam,
): AdmitRoutineItem[] {
  const studentClass = normalizeClass(student.admissionClass);

  if (!studentClass) return [];

  return (Array.isArray(exam.routine) ? exam.routine : [])
    .filter((item) => normalizeClass(item.admissionClass) === studentClass)
    .sort((a, b) => {
      const dateA = new Date(a.examDate).getTime();
      const dateB = new Date(b.examDate).getTime();

      return (
        (Number.isNaN(dateA) ? 0 : dateA) - (Number.isNaN(dateB) ? 0 : dateB)
      );
    });
}

/* ========================= HTML BUILDER ========================= */

function buildAdmitCardHTML(
  student: AdmitStudent,
  exam: AdmitExam,
  logo: string,
  photo: string,
): string {
  const routine = getStudentRoutine(student, exam);

  const routineRows = routine
    .map(
      (item, index) => `
        <tr style="background:${index % 2 ? "#F4F7F5" : "#FFFFFF"}">
          <td>${index + 1}</td>

          <td>
            <strong>${escapeHtml(item.subject)}</strong>
            ${
              item.subjectBn
                ? `<span class="bn">${escapeHtml(item.subjectBn)}</span>`
                : ""
            }
          </td>

          <td>${escapeHtml(formatDate(item.examDate))}</td>

          <td>
            ${escapeHtml(item.startTime)} –
            ${escapeHtml(item.endTime)}
          </td>

          <td>${escapeHtml(item.room || "—")}</td>
        </tr>
      `,
    )
    .join("");

  const instructions = [
    "Bring this admit card to the examination hall.",
    "Arrive at least 15 minutes before the examination.",
    "Mobile phones and unauthorized materials are not allowed.",
    ...(Array.isArray(exam.instructions) ? exam.instructions : []),
  ];

  const instructionRows = instructions
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");

  const infoRow = (label: string, value?: string, isBn = false) => `
    <div class="info-row">
      <span class="info-label ${isBn ? "bn-text" : ""}">${escapeHtml(label)}</span>
      <span class="info-colon">:</span>
      <strong class="${isBn ? "bn-text" : ""}">${escapeHtml(value || "—")}</strong>
    </div>
  `;

  return `
    <section class="admit-card">
      <div class="outer-border">
        <div class="inner-border">

          <!-- Full-page institution logo watermark -->
          ${logo ? `<img class="watermark" src="${logo}" alt="" />` : ""}

          <header class="header">

            <div class="logo">
              ${
                logo
                  ? `<img src="${logo}" alt="Al-Muhib Logo">`
                  : `<span>AL-MUHIB</span>`
              }
            </div>

            <div class="school-info">
              <h1 class="bn-text">${SCHOOL_NAME_BN}</h1>
              <h2>${SCHOOL_NAME_EN}</h2>

              <div class="accent"></div>

              <p>Banglabazar, Barishal Sadar, Barishal</p>
              <p>Phone: +8801334-422192</p>

              <p class="motto">
                "Education is the Backbone of the Nation"
              </p>
            </div>

            <div class="header-spacer" aria-hidden="true"></div>

          </header>

          <div class="document-title">

            <div class="title-badge">ADMIT CARD</div>

            <p>${escapeHtml(exam.examName)}</p>

            ${
              exam.examNameBn
                ? `<span class="bn-text">${escapeHtml(exam.examNameBn)}</span>`
                : ""
            }

            <small>Session: ${escapeHtml(exam.session)}</small>

          </div>

          <div class="section-heading">
            STUDENT INFORMATION
          </div>

          <div class="student-info-wrapper">
            <div class="student-details-col">
              ${infoRow("Student Name", student.studentNameEn)}
              ${infoRow("বাংলা নাম", student.studentNameBn, true)}
              ${infoRow("Student ID", student.studentId)}
              ${infoRow("Admission ID", student.admissionId)}
              ${infoRow("Father's Name", student.fatherName)}
              ${infoRow("Mother's Name", student.motherName)}
              ${infoRow("Class", student.admissionClass)}
              ${infoRow("Department", departmentLabel(student.department), true)}
              ${infoRow("Roll", student.rollNo)}
              ${infoRow("Section", student.section)}
              ${infoRow("Date of Birth", formatDate(student.dob))}
              ${infoRow("Guardian Phone", student.guardianPhone)}
            </div>

            <div class="student-photo-col">
              <div class="photo">
                ${
                  photo
                    ? `<img src="${photo}" alt="Student photo">`
                    : `<span>STUDENT<br>PHOTO</span>`
                }
              </div>
            </div>
          </div>

          <div class="section-heading routine-heading">

            <span>EXAMINATION ROUTINE</span>

            <span>
              CLASS: ${escapeHtml(student.admissionClass || "—")}
            </span>

          </div>

          ${
            routine.length
              ? `
                <table class="routine-table">

                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Subject</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Room</th>
                    </tr>
                  </thead>

                  <tbody>
                    ${routineRows}
                  </tbody>

                </table>
              `
              : `
                <div class="empty-routine">
                  No routine published for this class.
                </div>
              `
          }

          <div class="instructions">

            <h3>Important Instructions</h3>

            <ul>
              ${instructionRows}
            </ul>

          </div>

          <div class="signatures">

            <div>
              <span></span>
              <strong>Student Signature</strong>
            </div>

            <div>
              <span></span>
              <strong>Class Teacher</strong>
            </div>

            <div>
              <span></span>
              <strong>Principal's Signature</strong>
            </div>

          </div>

          <footer>
            Computer-generated admit card · ${escapeHtml(PDF_DATE())}
          </footer>

        </div>
      </div>
    </section>
  `;
}

/* ========================= STYLES ========================= */

function getStyles(): string {
  return `
    @import url('https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap');

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    html,
    body {
      margin: 0;
      padding: 0;
      font-family: "Hind Siliguri", Arial, sans-serif;
      color: ${TEXT};
      background: #ffffff;
    }

    .bn-text {
      font-family: "Hind Siliguri", Arial, sans-serif;
    }

    /* CARD */

    .admit-card {
      width: ${PAGE_WIDTH}px;
      height: auto;
      min-height: 0;
      padding: 9px;
      margin: 0;
      background: #ffffff;
      box-sizing: border-box;
      overflow: visible;
    }

    .outer-border {
      width: 100%;
      height: auto;
      border: 2px solid ${GREEN};
      padding: 3px;
      box-sizing: border-box;
    }

    .inner-border {
      position: relative;
      isolation: isolate;
      overflow: hidden;
      border: 1px solid ${RED};
      padding: 10px;
    }

    /* Full-page institution logo watermark */
    .watermark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 430px;
      height: 430px;
      max-width: 75%;
      object-fit: contain;
      opacity: 0.07;
      pointer-events: none;
      z-index: 0;
    }

    /* Keep all admit-card content above the watermark */
    .inner-border > *:not(.watermark) {
      position: relative;
      z-index: 1;
    }

    /* HEADER */

    .header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding-bottom: 7px;
      border-bottom: 2px solid ${GREEN};
    }

    .logo {
      width: 66px;
      height: 66px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: ${GREEN};
      font-size: 10px;
      font-weight: 700;
      text-align: center;
    }

    .logo img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }

    .header-spacer {
      width: 66px;
      flex-shrink: 0;
    }

    .school-info {
      flex: 1;
      text-align: center;
      min-width: 0;
    }

    .school-info h1 {
      margin: 0;
      color: ${GREEN};
      font-size: 24px;
      line-height: 1.3;
      font-weight: 700;
    }

    .school-info h2 {
      margin: 1px 0 3px;
      color: ${RED};
      font-size: 12px;
      line-height: 1.3;
      font-weight: 700;
      letter-spacing: 0.4px;
    }

    .school-info p {
      margin: 2px 0;
      font-size: 9px;
      line-height: 1.35;
    }

    .school-info .motto {
      color: ${RED};
      font-style: italic;
      font-size: 9px;
    }

    .accent {
      width: 65px;
      height: 2px;
      margin: 3px auto;
      background: ${LIME};
    }

    /* DOCUMENT TITLE */

    .document-title {
      text-align: center;
      margin: 8px 0 7px;
    }

    .title-badge {
      display: inline-block;
      padding: 5px 28px;
      background: ${GREEN};
      color: #ffffff;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 1.5px;
    }

    .document-title p {
      margin: 5px 0 2px;
      font-size: 13px;
      font-weight: 700;
      line-height: 1.4;
    }

    .document-title span {
      display: block;
      font-size: 11px;
      font-weight: 600;
      line-height: 1.4;
    }

    .document-title small {
      display: block;
      margin-top: 2px;
      font-size: 9px;
      color: ${MUTED};
    }

    /* SECTION HEADINGS */

    .section-heading {
      background: ${GREEN};
      color: #ffffff;
      padding: 6px 9px;
      font-size: 10px;
      line-height: 1.4;
      font-weight: 700;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }

    /* STUDENT INFORMATION + OPPOSITE PHOTO */

    .student-info-wrapper {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 18px;
      border: 1px solid ${BORDER};
      padding: 8px 12px;
      margin-bottom: 5px;
      background: rgba(255, 255, 255, 0.85);
    }

    .student-details-col {
      flex: 1;
      min-width: 0;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0 18px;
    }

    .info-row {
      display: flex;
      align-items: baseline;
      gap: 6px;
      padding: 4px 2px;
      border-bottom: 1px dashed ${BORDER};
      font-size: 10.5px;
      line-height: 1.4;
      min-width: 0;
    }

    .info-label {
      color: ${GREEN};
      font-weight: 700;
      min-width: 98px;
      flex-shrink: 0;
    }

    .info-colon {
      color: ${GREEN};
      font-weight: 700;
      flex-shrink: 0;
    }

    .info-row strong {
      overflow-wrap: anywhere;
      font-weight: 600;
      min-width: 0;
    }

    .student-photo-col {
      width: 115px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      padding-top: 4px;
    }

    .photo {
      width: 105px;
      height: 125px;
      border: 2px solid ${GREEN};
      background: #F4F7F5;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      font-size: 9px;
      font-weight: 700;
      color: ${GREEN};
      overflow: hidden;
      border-radius: 4px;
    }

    .photo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    /* EXAM ROUTINE */

    .routine-heading {
      margin-top: 3px;
    }

    .routine-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: 10px;
      line-height: 1.4;
    }

    .routine-table th {
      background: #EAF6EF;
      color: ${GREEN};
      font-weight: 700;
    }

    .routine-table th,
    .routine-table td {
      border: 1px solid ${BORDER};
      padding: 7px 6px;
      text-align: center;
      vertical-align: middle;
    }

    .routine-table th:first-child,
    .routine-table td:first-child {
      text-align: center;
      width: 42px;
    }

    .routine-table th:nth-child(2),
    .routine-table td:nth-child(2) {
      text-align: center;
    }

    .routine-table tr {
      break-inside: avoid;
    }

    .routine-table td strong {
      display: block;
      text-align: center;
      font-weight: 700;
    }

    .bn {
      display: block;
      text-align: center;
      font-size: 9.5px;
      font-family: "Hind Siliguri", Arial, sans-serif;
      color: ${MUTED};
      margin-top: 2px;
    }

    .empty-routine {
      border: 1px solid ${BORDER};
      padding: 9px;
      text-align: center;
      font-size: 10px;
      color: ${MUTED};
    }

    /* INSTRUCTIONS */

    .instructions {
      margin-top: 7px;
      padding: 7px 10px;
      border: 1px solid ${BORDER};
      background: #F4F7F5;
      font-size: 9.5px;
      line-height: 1.5;
    }

    .instructions h3 {
      margin: 0 0 4px;
      color: ${GREEN};
      font-size: 10px;
      font-weight: 700;
    }

    .instructions ul {
      margin: 0;
      padding-left: 17px;
    }

    .instructions li {
      margin: 2px 0;
      overflow-wrap: anywhere;
    }

    /* SIGNATURES */

    .signatures {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 20px;
      margin-top: 22px;
      padding: 0 2px;
    }

    .signatures div {
      flex: 1;
      min-width: 0;
      text-align: center;
      font-size: 9px;
      line-height: 1.4;
      color: ${GREEN};
    }

    .signatures span {
      display: block;
      height: 18px;
      border-bottom: 1px solid ${GREEN};
      margin-bottom: 5px;
    }

    /* FOOTER */

    footer {
      position: static;
      width: 100%;
      margin-top: 12px;
      border-top: 1px solid ${LIME};
      padding-top: 5px;
      text-align: center;
      font-size: 8px;
      line-height: 1.4;
      color: ${MUTED};
    }
  `;
}

/* ========================= RENDER ========================= */

async function renderCard(
  student: AdmitStudent,
  exam: AdmitExam,
  logo: string,
): Promise<HTMLElement> {
  const photo = await imageToBase64(student.studentPhoto);

  const container = document.createElement("div");

  Object.assign(container.style, {
    position: "fixed",
    left: "-10000px",
    top: "0",
    width: `${PAGE_WIDTH}px`,
    height: "auto",
    minHeight: "0",
    background: "#ffffff",
    overflow: "visible",
    margin: "0",
    padding: "0",
    zIndex: "-1",
  });

  container.innerHTML = `
    <style>${getStyles()}</style>
    ${buildAdmitCardHTML(student, exam, logo, photo)}
  `;

  document.body.appendChild(container);

  const images = Array.from(container.querySelectorAll("img"));

  await Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }

          img.onload = () => resolve();
          img.onerror = () => resolve();

          setTimeout(resolve, 3000);
        }),
    ),
  );

  if ("fonts" in document) {
    await document.fonts.ready;
    try {
      await document.fonts.load('700 16px "Hind Siliguri"');
      await document.fonts.load('400 16px "Hind Siliguri"');
    } catch {
      // ignore font load fallback errors
    }
  }

  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );

  return container;
}

/* ========================= PDF HELPERS ========================= */

async function cardToCanvas(
  element: HTMLElement,
): Promise<HTMLCanvasElement> {
  const cardElement = element.querySelector<HTMLElement>(".admit-card");

  if (!cardElement) {
    throw new Error("Admit card element not found in container.");
  }

  const html2pdf = (await import("html2pdf.js")).default;

  const actualWidth = Math.ceil(cardElement.scrollWidth);
  const actualHeight = Math.ceil(cardElement.scrollHeight);

  const canvas = await html2pdf()
    .set({
      margin: 0,

      html2canvas: {
        scale: CANVAS_SCALE,
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#ffffff",
        logging: false,

        width: actualWidth,
        height: actualHeight,
        windowWidth: actualWidth,
        windowHeight: actualHeight,

        scrollX: 0,
        scrollY: 0,
      },
    })
    .from(cardElement)
    .toCanvas()
    .get("canvas");

  return canvas as HTMLCanvasElement;
}

function getPdfPageHeight(canvas: HTMLCanvasElement): number {
  if (!canvas.width || !canvas.height) {
    throw new Error("Unable to calculate PDF dimensions.");
  }

  return (PAGE_WIDTH * canvas.height) / canvas.width;
}

async function createPdf(pageHeight: number): Promise<JsPDFType> {
  const { jsPDF } = await import("jspdf");

  return new jsPDF({
    orientation: "landscape",
    unit: "px",
    format: [PAGE_WIDTH, pageHeight],
    hotfixes: ["px_scaling"],
    compress: true,
  });
}

function addCanvasToPdf(
  pdf: JsPDFType,
  canvas: HTMLCanvasElement,
  pageHeight: number,
  quality = 0.95,
): void {
  pdf.addImage(
    canvas.toDataURL("image/jpeg", quality),
    "JPEG",
    0,
    0,
    PAGE_WIDTH,
    pageHeight,
  );
}

const safeFileName = (value: string): string =>
  value.replace(/[^a-zA-Z0-9-_]/g, "_") || "admit-card";

/* ========================= PUBLIC API ========================= */

export async function downloadSingleAdmitCard(
  student: AdmitStudent,
  exam: AdmitExam,
): Promise<void> {
  const logo = await imageToBase64(LOGO_PATH);

  const container = await renderCard(student, exam, logo);

  try {
    const canvas = await cardToCanvas(container);

    const pageHeight = getPdfPageHeight(canvas);

    const pdf = await createPdf(pageHeight);

    addCanvasToPdf(pdf, canvas, pageHeight, 0.95);

    pdf.save(
      `AdmitCard_${safeFileName(student.studentId)}_${safeFileName(
        exam.examName,
      )}.pdf`,
    );
  } finally {
    container.remove();
  }
}

export async function downloadBulkAdmitCards(
  students: AdmitStudent[],
  exam: AdmitExam,
): Promise<void> {
  if (!students.length) {
    throw new Error("No students found.");
  }

  const logo = await imageToBase64(LOGO_PATH);

  let pdf: JsPDFType | null = null;

  for (let index = 0; index < students.length; index++) {
    const student = students[index];

    const container = await renderCard(student, exam, logo);

    try {
      const canvas = await cardToCanvas(container);

      const pageHeight = getPdfPageHeight(canvas);

      if (index === 0) {
        pdf = await createPdf(pageHeight);
      } else {
        pdf!.addPage([PAGE_WIDTH, pageHeight], "landscape");
      }

      addCanvasToPdf(pdf!, canvas, pageHeight, 0.92);
    } finally {
      container.remove();
    }
  }

  if (!pdf) {
    throw new Error("Unable to generate PDF.");
  }

  pdf.save(
    `AdmitCards_${safeFileName(exam.examName)}_${safeFileName(
      exam.session,
    )}.pdf`,
  );
}