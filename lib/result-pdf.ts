
import html2pdf from "html2pdf.js";

export interface MarksheetResult {
  _id: string;
  studentId: string;
  studentNameEn: string;
  studentNameBn?: string;
  fatherName?: string;
  motherName?: string;
  dateOfBirth?: string;
  studentPhoto?: string;
  examName: string;
  examYear: string;
  admissionClass?: string;
  department?: string;
  section?: string;
  roll?: string;
  rollNo?: string;
  subjects: Array<{
    subjectName: string;
    totalMarks?: number;
    fullMarks?: number;
    obtainedMarks: number;
    grade?: string;
    gpa?: string;
  }>;
  totalMarks: number;
  obtainedTotal: number;
  percentage: number;
  grade: string;
  status: string;
  position?: number;
  remarks?: string;
  createdAt?: string;
}

/* =========================================================
   AL HERA COLOR SYSTEM
========================================================= */

const COLORS = {
  green: "#006B3F",
  greenDark: "#005632",
  greenLight: "#EAF6EF",
  lime: "#8BCB3A",
  limeLight: "#F1F9E5",
  red: "#C91F2B",
  redLight: "#FCEBED",
  gold: "#F4C20D",
  goldLight: "#FFF8D9",
  text: "#17251F",
  muted: "#5F6B64",
  border: "#006B3F",
  lightBorder: "#CFE1D7",
  gray: "#F4F7F5",
  white: "#FFFFFF",
};

/* =========================================================
   INSTITUTE LOGO
========================================================= */

const INSTITUTE_LOGO_URL =
  "https://i.ibb.co.com/1J4wtPZT/Whats-App-Image-2026-12-02-at-7-53-50-PM.png";

/* =========================================================
   BANGLA FONT
========================================================= */

const BANGLA_FONT_URL =
  "https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap";

let fontLoadingPromise: Promise<void> | null = null;

async function loadBanglaFont(): Promise<void> {
  if (typeof document === "undefined") return;

  if (!fontLoadingPromise) {
    fontLoadingPromise = (async () => {
      const existingLink = document.querySelector<HTMLLinkElement>(
        'link[data-marksheet-font="hind-siliguri"]'
      );

      if (!existingLink) {
        const link = document.createElement("link");

        link.rel = "stylesheet";
        link.href = BANGLA_FONT_URL;
        link.dataset.marksheetFont = "hind-siliguri";

        document.head.appendChild(link);

        await new Promise<void>((resolve) => {
          link.onload = () => resolve();
          link.onerror = () => resolve();

          setTimeout(resolve, 8000);
        });
      }

      try {
        await document.fonts.load('16px "Hind Siliguri"');
        await document.fonts.ready;
      } catch (error) {
        console.warn("Hind Siliguri font loading failed:", error);
      }
    })();
  }

  await fontLoadingPromise;
}

/* =========================================================
   A4 DIMENSIONS
========================================================= */

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

/* =========================================================
   GPA HELPERS
========================================================= */

function getGPAFromMarks(
  obtained: number,
  full: number
): { gpa: string; grade: string } {
  const pct = full > 0 ? (obtained / full) * 100 : 0;

  if (pct >= 80) return { gpa: "5.00", grade: "A+" };
  if (pct >= 70) return { gpa: "4.00", grade: "A" };
  if (pct >= 60) return { gpa: "3.50", grade: "A-" };
  if (pct >= 50) return { gpa: "3.00", grade: "B" };
  if (pct >= 40) return { gpa: "2.00", grade: "C" };
  if (pct >= 33) return { gpa: "1.00", grade: "D" };

  return { gpa: "0.00", grade: "F" };
}

function getOverallGPAFromPercentage(
  percentage: number
): string {
  if (percentage >= 80) return "5.00";
  if (percentage >= 70) return "4.00";
  if (percentage >= 60) return "3.50";
  if (percentage >= 50) return "3.00";
  if (percentage >= 40) return "2.00";
  if (percentage >= 33) return "1.00";

  return "0.00";
}

/* =========================================================
   IMAGE → BASE64
========================================================= */

async function toBase64(url: string): Promise<string> {
  if (!url) return "";

  if (url.startsWith("data:")) return url;

  try {
    const res = await fetch(url, {
      mode: "cors",
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${url}`);
    }

    const blob = await res.blob();

    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();

      reader.onloadend = () => {
        resolve(reader.result as string);
      };

      reader.onerror = reject;

      reader.readAsDataURL(blob);
    });
  } catch (err) {
    console.warn("Image → base64 failed:", url, err);
    return "";
  }
}

/* =========================================================
   SIGNATURE IMAGES
========================================================= */

async function getSignatureBase64(
  path: string
): Promise<string> {
  return toBase64(path);
}

async function loadSignatureImages(): Promise<{
  teacherSignature: string;
  principalSignature: string;
}> {
  const [teacherSignature, principalSignature] =
    await Promise.all([
      getSignatureBase64("/Images/teacher.png"),
      getSignatureBase64("/Images/principal.png"),
    ]);

  return {
    teacherSignature,
    principalSignature,
  };
}

/* =========================================================
   BUILD MARKSHEET HTML
========================================================= */

function buildMarksheetHTML(
  data: MarksheetResult,
  logoBase64: string,
  photoBase64: string,
  teacherSignatureBase64 = "",
  principalSignatureBase64 = ""
): string {
  const overallGPA = getOverallGPAFromPercentage(
    Number(data.percentage || 0)
  );

  const subjects = Array.isArray(data.subjects)
    ? data.subjects
    : [];

  /* =======================================================
     SUBJECT ROWS
  ======================================================= */

  const subjectRows = subjects.length
    ? subjects
        .map((subject, index) => {
          const full = Number(
            subject.fullMarks || subject.totalMarks || 0
          );

          const obtained = Number(subject.obtainedMarks || 0);

          const { gpa, grade } = getGPAFromMarks(
            obtained,
            full
          );

          return `
            <tr style="background:${
              index % 2 === 0
                ? COLORS.white
                : COLORS.greenLight
            };">
              <td style="
                border:1px solid ${COLORS.lightBorder};
                padding:5px 4px;
                font-weight:bold;
                color:${COLORS.green};
                font-size:11px;
              ">
                ${String(index + 1).padStart(2, "0")}
              </td>

              <td style="
                border:1px solid ${COLORS.lightBorder};
                padding:5px 8px;
                font-weight:500;
                font-size:11px;
              ">
                ${subject.subjectName || "-"}
              </td>

              <td style="
                border:1px solid ${COLORS.lightBorder};
                padding:5px 4px;
                text-align:center;
                font-size:11px;
              ">
                ${full}
              </td>

              <td style="
                border:1px solid ${COLORS.lightBorder};
                padding:5px 4px;
                text-align:center;
                font-weight:bold;
                color:${COLORS.green};
                font-size:11px;
              ">
                ${obtained}
              </td>

              <td style="
                border:1px solid ${COLORS.lightBorder};
                padding:5px 4px;
                text-align:center;
                font-size:11px;
              ">
                ${gpa}
              </td>

              <td style="
                border:1px solid ${COLORS.lightBorder};
                padding:5px 4px;
                text-align:center;
                font-weight:bold;
                font-size:11px;
                color:${grade === "F" ? COLORS.red : COLORS.green};
              ">
                ${grade}
              </td>
            </tr>
          `;
        })
        .join("")
    : `
        <tr>
          <td colspan="6" style="
            border:1px solid ${COLORS.lightBorder};
            padding:12px;
            text-align:center;
            color:${COLORS.muted};
            font-size:11px;
          ">
            No subject marks available
          </td>
        </tr>
      `;

  /* =======================================================
     GRADE TABLE
  ======================================================= */

  const gradeRows = [
    ["80-100%", "5.00", "A+"],
    ["70-79%", "4.00", "A"],
    ["60-69%", "3.50", "A-"],
    ["50-59%", "3.00", "B"],
    ["40-49%", "2.00", "C"],
    ["33-39%", "1.00", "D"],
    ["0-32%", "0.00", "F"],
  ]
    .map(
      ([range, gpa, grade]) => `
        <tr>
          <td style="
            border:1px solid ${COLORS.lightBorder};
            padding:2px 4px;
            font-weight:500;
            font-size:9.5px;
          ">
            ${range}
          </td>

          <td style="
            border:1px solid ${COLORS.lightBorder};
            padding:2px 4px;
            font-weight:bold;
            color:${COLORS.green};
            font-size:9.5px;
          ">
            ${gpa}
          </td>

          <td style="
            border:1px solid ${COLORS.lightBorder};
            padding:2px 4px;
            font-weight:bold;
            font-size:9.5px;
            color:${grade === "F" ? COLORS.red : COLORS.green};
          ">
            ${grade}
          </td>
        </tr>
      `
    )
    .join("");

  /* =======================================================
     SUMMARY
  ======================================================= */

  const summaryLines = [
    {
      label: "Status",
      value: data.status === "pass" ? "PASSED" : "FAILED",
      color:
        data.status === "pass" ? COLORS.green : COLORS.red,
    },
    {
      label: "Total Marks",
      value: String(data.totalMarks ?? 0),
      color: COLORS.text,
    },
    {
      label: "Obtained Marks",
      value: String(data.obtainedTotal ?? 0),
      color: COLORS.text,
    },
    {
      label: "GPA",
      value: overallGPA,
      color: COLORS.text,
    },
    {
      label: "Grade",
      value: data.grade || "-",
      color: COLORS.text,
    },
    {
      label: "Percentage",
      value: `${Number(data.percentage || 0).toFixed(2)}%`,
      color: COLORS.text,
    },
  ]
    .map(
      ({ label, value, color }) => `
        <tr>
          <td style="
            border:1px solid ${COLORS.lightBorder};
            background:${COLORS.greenLight};
            padding:5px 12px;
            font-weight:bold;
            color:${COLORS.green};
            width:50%;
            font-size:11px;
          ">
            ${label}
          </td>

          <td style="
            border:1px solid ${COLORS.lightBorder};
            padding:5px 12px;
            text-align:center;
            font-weight:bold;
            color:${color};
            font-size:11px;
          ">
            ${value}
          </td>
        </tr>
      `
    )
    .join("");

  /* =======================================================
     STUDENT INFO LINE
  ======================================================= */

  const infoLine = (
    label: string,
    value: string,
    compact = false
  ) => `
    <div style="
      display:flex;
      align-items:baseline;
      gap:6px;
      font-size:${compact ? "11px" : "12px"};
      font-family:'Hind Siliguri',sans-serif;
    ">
      <span style="
        font-weight:bold;
        color:${COLORS.green};
        min-width:${compact ? "45px" : "115px"};
        display:inline-block;
      ">
        ${label} :
      </span>

      <span style="
        color:${COLORS.text};
        font-weight:600;
        flex:1;
      ">
        ${value}
      </span>
    </div>
  `;

  /* =======================================================
     PUBLISHED DATE
  ======================================================= */

  const publishedDate = new Date(
    data.createdAt || Date.now()
  ).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  /* =======================================================
     MARKSHEET HTML
  ======================================================= */

  return `
    <div style="
      width:210mm;
      min-height:297mm;
      height:297mm;
      padding:8mm;
      font-family:'Hind Siliguri',sans-serif;
      color:${COLORS.text};
      box-sizing:border-box;
      position:relative;
      overflow:hidden;
      background:#ffffff;
    ">

      <!-- LARGE CENTER WATERMARK -->

      ${
        logoBase64
          ? `
            <img
              src="${logoBase64}"
              alt=""
              style="
                position:absolute;
                width:185mm;
                height:185mm;
                object-fit:contain;
                left:50%;
                top:50%;
                transform:translate(-50%,-50%);
                opacity:0.075;
                filter:drop-shadow(0 0 12px rgba(0,107,63,0.20));
                z-index:1;
                pointer-events:none;
                user-select:none;
              "
            />
          `
          : ""
      }

      <!-- MAIN CONTENT -->

      <div style="
        position:relative;
        z-index:2;
      ">

        <!-- OUTER BORDER -->

        <div style="
          border:2px solid ${COLORS.green};
          padding:3px;
          min-height:100%;
          box-sizing:border-box;
          position:relative;
        ">

          <div style="
            border:1px solid ${COLORS.red};
            padding:6mm;
            min-height:100%;
            box-sizing:border-box;
          ">

            <!-- HEADER -->

            <div style="
              display:flex;
              align-items:center;
              justify-content:space-between;
              padding-bottom:4mm;
              border-bottom:2px solid ${COLORS.green};
            ">

              <!-- INSTITUTE LOGO -->

              <div style="
                width:72px;
                height:72px;
                flex-shrink:0;
                display:flex;
                align-items:center;
                justify-content:center;
              ">
                ${
                  logoBase64
                    ? `
                      <img
                        src="${logoBase64}"
                        alt="Institute Logo"
                        style="
                          width:100%;
                          height:100%;
                          object-fit:contain;
                        "
                      />
                    `
                    : ""
                }
              </div>

              <!-- INSTITUTE INFO -->

              <div style="
                flex:1;
                text-align:center;
                padding:0 10px;
              ">

                <h1 style="
                  font-family:'Hind Siliguri',sans-serif;
                  font-size:24px;
                  font-weight:700;
                  color:${COLORS.green};
                  letter-spacing:0.2px;
                  margin:0;
                ">
                  দারুল আবরার মডেল মাদরাসা
                </h1>

                <p style="
                  font-family:'Times New Roman',serif;
                  font-size:13px;
                  font-weight:bold;
                  color:${COLORS.red};
                  margin:3px 0 0 0;
                  letter-spacing:1px;
                ">
                  DARUL ABRAR MODEL MADRASA
                </p>

                <div style="
                  width:80px;
                  height:3px;
                  background:${COLORS.lime};
                  margin:5px auto 4px;
                  border-radius:999px;
                "></div>

                <p style="
                  font-size:10px;
                  color:#374151;
                  margin:3px 0 0 0;
                ">
                  Banglabazar, Barishal Sadar, Barishal
                </p>

                <p style="
                  font-size:10px;
                  color:#374151;
                  margin:1px 0 0 0;
                ">
                  Phone: +8801334-422192
                </p>

                <p style="
                  font-size:10px;
                  font-style:italic;
                  color:${COLORS.red};
                  margin:3px 0 0 0;
                ">
                  "Education is the Backbone of the Nation"
                </p>

              </div>

              <!-- STUDENT PHOTO - INCREASED SIZE -->

              <div style="
                width:95px;
                height:115px;
                border:2px solid ${COLORS.green};
                overflow:hidden;
                flex-shrink:0;
                background:${COLORS.gray};
                border-radius:3px;
                box-shadow:0 2px 6px rgba(0,107,63,0.15);
              ">
                ${
                  photoBase64
                    ? `
                      <img
                        src="${photoBase64}"
                        alt="Student Photo"
                        style="
                          width:100%;
                          height:100%;
                          object-fit:cover;
                          object-position:center;
                          display:block;
                        "
                      />
                    `
                    : `
                      <div style="
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        height:100%;
                        color:${COLORS.green};
                        font-size:12px;
                        font-weight:bold;
                      ">
                        PHOTO
                      </div>
                    `
                }
              </div>

            </div>

            <!-- TITLE -->

            <div style="
              display:flex;
              justify-content:center;
              margin:5mm 0;
            ">
              <div style="
                background:${COLORS.green};
                color:${COLORS.white};
                padding:6px 40px;
                font-size:14px;
                font-weight:bold;
                letter-spacing:2px;
                text-transform:uppercase;
                clip-path:polygon(
                  6% 0%, 94% 0%, 100% 50%,
                  94% 100%, 6% 100%, 0% 50%
                );
              ">
                MARK SHEET — ${data.examName || "-"}
              </div>
            </div>

            <!-- STUDENT INFO + GRADE TABLE -->

            <div style="
              display:grid;
              grid-template-columns:1fr 55mm;
              gap:5mm;
              margin-bottom:5mm;
            ">

              <!-- STUDENT DETAILS -->

              <div style="
                display:flex;
                flex-direction:column;
                gap:2.5mm;
              ">

                ${infoLine(
                  "Student Name",
                  data.studentNameEn || "-"
                )}

                ${infoLine(
                  "Student Name (Bn)",
                  data.studentNameBn || "-"
                )}

                ${infoLine(
                  "Father's Name",
                  data.fatherName || "-"
                )}

                ${infoLine(
                  "Mother's Name",
                  data.motherName || "-"
                )}

                ${infoLine(
                  "Student ID",
                  data.studentId || "-"
                )}

                ${infoLine(
                  "Session",
                  data.examYear || "-"
                )}

                <div style="
                  display:grid;
                  grid-template-columns:1fr 1fr 1fr;
                  gap:3mm;
                  margin-top:1mm;
                ">

                  ${infoLine(
                    "Class",
                    data.admissionClass || "-",
                    true
                  )}

                  ${infoLine(
                    "Roll",
                    data.rollNo || data.roll || "-",
                    true
                  )}

                  ${infoLine(
                    "Section",
                    data.section || "-",
                    true
                  )}

                </div>

              </div>

              <!-- GRADE TABLE -->

              <div>

                <table style="
                  width:100%;
                  border-collapse:collapse;
                  font-size:9.5px;
                  border:1.5px solid ${COLORS.green};
                  font-family:'Times New Roman',serif;
                ">

                  <thead>
                    <tr style="
                      background:${COLORS.green};
                      color:${COLORS.white};
                    ">

                      <th style="
                        border:1px solid ${COLORS.green};
                        padding:3px 4px;
                      ">
                        Marks Range
                      </th>

                      <th style="
                        border:1px solid ${COLORS.green};
                        padding:3px 4px;
                      ">
                        GPA
                      </th>

                      <th style="
                        border:1px solid ${COLORS.green};
                        padding:3px 4px;
                      ">
                        Grade
                      </th>

                    </tr>
                  </thead>

                  <tbody style="text-align:center;">
                    ${gradeRows}
                  </tbody>

                </table>

              </div>

            </div>

            <!-- SUBJECT TABLE -->

            <table style="
              width:100%;
              border-collapse:collapse;
              font-size:11px;
              border:1.5px solid ${COLORS.green};
            ">

              <thead>

                <tr style="
                  background:${COLORS.green};
                  color:${COLORS.white};
                ">

                  <th style="
                    border:1px solid ${COLORS.green};
                    padding:6px 4px;
                    text-align:left;
                    width:10%;
                  ">
                    SL
                  </th>

                  <th style="
                    border:1px solid ${COLORS.green};
                    padding:6px 8px;
                    text-align:left;
                  ">
                    Subject Name
                  </th>

                  <th style="
                    border:1px solid ${COLORS.green};
                    padding:6px 4px;
                    text-align:center;
                    width:15%;
                  ">
                    Total Marks
                  </th>

                  <th style="
                    border:1px solid ${COLORS.green};
                    padding:6px 4px;
                    text-align:center;
                    width:15%;
                  ">
                    Obtained Marks
                  </th>

                  <th style="
                    border:1px solid ${COLORS.green};
                    padding:6px 4px;
                    text-align:center;
                    width:10%;
                  ">
                    GPA
                  </th>

                  <th style="
                    border:1px solid ${COLORS.green};
                    padding:6px 4px;
                    text-align:center;
                    width:10%;
                  ">
                    Grade
                  </th>

                </tr>

              </thead>

              <tbody>
                ${subjectRows}
              </tbody>

            </table>

            <!-- SUMMARY TITLE -->

            <div style="
              display:flex;
              justify-content:center;
              margin-top:8mm;
            ">
              <div style="
                background:${COLORS.red};
                color:${COLORS.white};
                padding:5px 40px;
                font-size:13px;
                font-weight:bold;
                letter-spacing:2px;
                text-transform:uppercase;
                border-radius:999px;
                border-bottom:3px solid ${COLORS.gold};
              ">
                Summary
              </div>
            </div>

            <!-- SUMMARY TABLE -->

            <div style="
              display:flex;
              justify-content:center;
              margin-top:4mm;
            ">

              <table style="
                width:70%;
                border-collapse:collapse;
                font-size:11px;
              ">

                <tbody>
                  ${summaryLines}
                </tbody>

              </table>

            </div>

            <!-- SIGNATURES -->

            <div style="
              display:flex;
              justify-content:space-between;
              align-items:flex-end;
              margin-top:15mm;
              padding:0 8mm;
              gap:20px;
            ">

              <!-- CLASS TEACHER SIGNATURE -->

              <div style="
                width:160px;
                flex-shrink:0;
                text-align:center;
              ">

                <div style="
                  height:45px;
                  display:flex;
                  align-items:center;
                  justify-content:center;
                  margin-bottom:4px;
                ">
                  ${
                    teacherSignatureBase64
                      ? `
                        <img
                          src="${teacherSignatureBase64}"
                          alt="Class Teacher Signature"
                          style="
                            max-width:140px;
                            max-height:42px;
                            width:auto;
                            height:auto;
                            object-fit:contain;
                            display:block;
                          "
                        />
                      `
                      : ""
                  }
                </div>

                <div style="
                  border-top:1px solid ${COLORS.green};
                  padding-top:5px;
                ">
                  <p style="
                    font-size:11px;
                    font-weight:bold;
                    color:${COLORS.green};
                    margin:0;
                  ">
                    Class Teacher's Signature
                  </p>
                </div>

              </div>

              <!-- PRINCIPAL SIGNATURE -->

              <div style="
                width:160px;
                flex-shrink:0;
                text-align:center;
              ">

                <div style="
                  height:45px;
                  display:flex;
                  align-items:center;
                  justify-content:center;
                  margin-bottom:4px;
                ">
                  ${
                    principalSignatureBase64
                      ? `
                        <img
                          src="${principalSignatureBase64}"
                          alt="Principal Signature"
                          style="
                            max-width:140px;
                            max-height:42px;
                            width:auto;
                            height:auto;
                            object-fit:contain;
                            display:block;
                          "
                        />
                      `
                      : ""
                  }
                </div>

                <div style="
                  border-top:1px solid ${COLORS.green};
                  padding-top:5px;
                ">
                  <p style="
                    font-size:11px;
                    font-weight:bold;
                    color:${COLORS.green};
                    margin:0;
                  ">
                    Principal's Signature
                  </p>
                </div>

              </div>

            </div>

            <!-- FOOTER -->

            <div style="
              margin-top:6mm;
              text-align:center;
              border-top:2px solid ${COLORS.lime};
              padding-top:2mm;
            ">
              <p style="
                font-size:9px;
                color:${COLORS.muted};
                margin:0;
              ">
                This is a computer-generated marksheet · Published: ${publishedDate}
              </p>
            </div>

          </div>
        </div>

      </div>

    </div>
  `;
}

/* =========================================================
   RENDER OFFSCREEN — A4 CONTAINER
========================================================= */

async function renderOffscreen(
  html: string,
  pageCount = 1
): Promise<HTMLElement> {
  // Ensure Bangla font is ready before PDF rendering.
  await loadBanglaFont();

  const totalHeight = A4_HEIGHT_PX * pageCount;

  const container = document.createElement("div");

  container.style.position = "fixed";
  container.style.left = "-99999px";
  container.style.top = "0";
  container.style.width = `${A4_WIDTH_PX}px`;
  container.style.height = `${totalHeight}px`;
  container.style.overflow = "hidden";
  container.style.background = "#ffffff";
  container.style.margin = "0";
  container.style.padding = "0";

  container.innerHTML = html;

  document.body.appendChild(container);

  void container.offsetHeight;

  // Wait for images.
  const imgs = container.querySelectorAll("img");

  await Promise.all(
    Array.from(imgs).map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve();
            return;
          }

          img.onload = () => resolve();
          img.onerror = () => resolve();

          setTimeout(resolve, 5000);
        })
    )
  );

  // Wait for fonts and layout.
  try {
    await document.fonts.load('16px "Hind Siliguri"');
    await document.fonts.ready;
  } catch (error) {
    console.warn("Font rendering warning:", error);
  }

  await new Promise((resolve) => setTimeout(resolve, 400));

  return container;
}

/* =========================================================
   RENDER CANVAS HELPER
========================================================= */

async function renderElementToCanvas(
  element: HTMLElement
): Promise<HTMLCanvasElement> {
  await loadBanglaFont();

  const html2pdfModule = await import("html2pdf.js");

  const canvas = await html2pdfModule
    .default()
    .set({
      margin: 0,
      html2canvas: {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        letterRendering: true,
        backgroundColor: "#ffffff",
        logging: false,
        scrollX: 0,
        scrollY: 0,
        width: A4_WIDTH_PX,
        height: A4_HEIGHT_PX,
        windowWidth: A4_WIDTH_PX,
        windowHeight: A4_HEIGHT_PX,
      },
    })
    .from(element)
    .toCanvas()
    .get("canvas");

  return canvas as HTMLCanvasElement;
}

/* =========================================================
   SINGLE PDF
========================================================= */

export async function downloadSingleMarksheet(
  result: MarksheetResult
): Promise<void> {
  await loadBanglaFont();

  let logoBase64 = "";

  try {
    logoBase64 = await toBase64(INSTITUTE_LOGO_URL);
  } catch (error) {
    console.warn("Logo loading failed:", error);
  }

  let photoBase64 = "";

  if (result.studentPhoto) {
    photoBase64 = await toBase64(result.studentPhoto);
  }

  const {
    teacherSignature,
    principalSignature,
  } = await loadSignatureImages();

  const html = buildMarksheetHTML(
    result,
    logoBase64,
    photoBase64,
    teacherSignature,
    principalSignature
  );

  const container = await renderOffscreen(html, 1);

  const target = container.firstElementChild as HTMLElement;

  const safeStudentId =
    result.studentId?.replace(/[^a-zA-Z0-9-_]/g, "_") ||
    "student";

  const safeExamName =
    result.examName?.replace(/[^a-zA-Z0-9-_]/g, "_") ||
    "exam";

  const safeExamYear =
    result.examYear?.replace(/[^a-zA-Z0-9-_]/g, "_") ||
    "";

  const fileName =
    `Marksheet_${safeStudentId}_${safeExamName}_${safeExamYear}.pdf`;

  try {
    const canvas = await renderElementToCanvas(target);

    const imgData = canvas.toDataURL("image/jpeg", 0.95);

    const { jsPDF } = await import("jspdf");

    const pdf = new jsPDF({
      unit: "px",
      format: [A4_WIDTH_PX, A4_HEIGHT_PX],
      orientation: "portrait",
      compress: true,
      hotfixes: ["px_scaling"],
    });

    pdf.addImage(
      imgData,
      "JPEG",
      0,
      0,
      A4_WIDTH_PX,
      A4_HEIGHT_PX,
      undefined,
      "FAST"
    );

    pdf.save(fileName);
  } finally {
    document.body.removeChild(container);
  }
}

/* =========================================================
   BULK PDF
========================================================= */

export async function downloadBulkMarksheets(
  results: MarksheetResult[],
  examName: string,
  examYear: string
): Promise<void> {
  if (!results.length) return;

  await loadBanglaFont();

  let logoBase64 = "";

  try {
    logoBase64 = await toBase64(INSTITUTE_LOGO_URL);
  } catch (error) {
    console.warn("Logo loading failed:", error);
  }

  // Load signatures once and reuse for every marksheet.

  const {
    teacherSignature,
    principalSignature,
  } = await loadSignatureImages();

  const safeExamName =
    examName?.replace(/[^a-zA-Z0-9-_]/g, "_") || "exam";

  const safeExamYear =
    examYear?.replace(/[^a-zA-Z0-9-_]/g, "_") || "";

  const fileName =
    `Marksheets_${safeExamName}_${safeExamYear}.pdf`;

  const { jsPDF } = await import("jspdf");

  const pdf = new jsPDF({
    unit: "px",
    format: [A4_WIDTH_PX, A4_HEIGHT_PX],
    orientation: "portrait",
    compress: true,
    hotfixes: ["px_scaling"],
  });

  for (let i = 0; i < results.length; i++) {
    const result = results[i];

    let photoBase64 = "";

    if (result.studentPhoto) {
      photoBase64 = await toBase64(result.studentPhoto);
    }

    const html = buildMarksheetHTML(
      result,
      logoBase64,
      photoBase64,
      teacherSignature,
      principalSignature
    );

    const container = await renderOffscreen(html, 1);

    const target = container.firstElementChild as HTMLElement;

    try {
      const canvas = await renderElementToCanvas(target);

      const imgData = canvas.toDataURL("image/jpeg", 0.92);

      if (i > 0) {
        pdf.addPage(
          [A4_WIDTH_PX, A4_HEIGHT_PX],
          "portrait"
        );
      }

      pdf.addImage(
        imgData,
        "JPEG",
        0,
        0,
        A4_WIDTH_PX,
        A4_HEIGHT_PX,
        undefined,
        "FAST"
      );
    } finally {
      document.body.removeChild(container);
    }
  }

  pdf.save(fileName);
}
