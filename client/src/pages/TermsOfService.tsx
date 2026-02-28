import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { ArrowLeft, FileText } from "lucide-react";

const RFD_EMBLEM = "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/NNwaEiSxPEOKskHi.PNG";

export default function TermsOfService() {
  const { language } = useI18n();
  const [, setLocation] = useLocation();
  const isTh = language === "th";

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50/80 to-white dark:from-gray-900 dark:to-gray-950">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Button variant="ghost" size="icon" onClick={() => setLocation("/")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <img src={RFD_EMBLEM} alt="กรมป่าไม้" className="w-12 h-12 rounded-full object-contain bg-white/90 p-0.5 shadow" />
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <FileText className="h-6 w-6 text-emerald-600" />
              {isTh ? "ข้อกำหนดและเงื่อนไขการใช้บริการ" : "Terms of Service"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isTh ? "กรมป่าไม้ กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม" : "Royal Forest Department, Ministry of Natural Resources and Environment"}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6 md:p-10 space-y-8 text-sm leading-relaxed text-gray-700 dark:text-gray-300">
          {/* Version info */}
          <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4 text-xs text-emerald-700 dark:text-emerald-300">
            {isTh ? "เวอร์ชัน 1.0 | มีผลบังคับใช้: 1 มกราคม 2568 | ปรับปรุงล่าสุด: กุมภาพันธ์ 2568" : "Version 1.0 | Effective: January 1, 2025 | Last Updated: February 2025"}
          </div>

          {isTh ? (
            <>
              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">1. คำนิยาม</h2>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li><strong>"ระบบ"</strong> หมายถึง ระบบบริการอัจฉริยะกรมป่าไม้ (Forest Smart Service)</li>
                  <li><strong>"กรม"</strong> หมายถึง กรมป่าไม้ กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม</li>
                  <li><strong>"ผู้ใช้บริการ"</strong> หมายถึง บุคคลธรรมดาหรือนิติบุคคลที่ใช้ระบบเพื่อยื่นคำขออนุญาต</li>
                  <li><strong>"คำขอ"</strong> หมายถึง คำขออนุญาตเข้าทำประโยชน์ในเขตป่าหรือเขตป่าสงวนแห่งชาติ</li>
                  <li><strong>"ใบอนุญาต"</strong> หมายถึง เอกสารอนุญาตที่ออกโดยกรมป่าไม้ตามกฎหมาย</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">2. ขอบเขตการให้บริการ</h2>
                <p>ระบบให้บริการยื่นคำขออนุญาตเข้าทำประโยชน์ในเขตป่าและเขตป่าสงวนแห่งชาติแบบออนไลน์ ครอบคลุมบริการ 7 ประเภท ดังนี้:</p>
                <ul className="list-disc list-inside space-y-1 ml-2 mt-2">
                  <li>มาตรา 4(1) กรุงเทพมหานคร — เข้าทำประโยชน์ในเขตป่า</li>
                  <li>มาตรา 4(1) ภูมิภาค — เข้าทำประโยชน์ในเขตป่า</li>
                  <li>มาตรา 13/1 — ใช้พื้นที่ป่าสงวนสำหรับหน่วยงานรัฐ</li>
                  <li>มาตรา 16 — เข้าทำประโยชน์หรืออยู่อาศัยในป่าสงวน</li>
                  <li>มาตรา 17 — ศึกษาวิจัยในป่าสงวน</li>
                  <li>มาตรา 18 — ผ่านทาง ใช้ทาง และเลี้ยงสัตว์ในป่าสงวน</li>
                  <li>มาตรา 20 — ปลูกสร้างสวนป่าในป่าสงวน</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">3. เงื่อนไขการใช้บริการ</h2>
                <ul className="list-decimal list-inside space-y-2 ml-2">
                  <li>ผู้ใช้บริการต้องให้ข้อมูลที่ถูกต้อง ครบถ้วน และเป็นปัจจุบัน</li>
                  <li>ผู้ใช้บริการต้องไม่ใช้ข้อมูลเท็จหรือปลอมแปลงเอกสาร ซึ่งมีโทษตามกฎหมาย</li>
                  <li>ผู้ใช้บริการต้องรักษาความลับของบัญชีผู้ใช้และรหัสผ่าน</li>
                  <li>ผู้ใช้บริการต้องไม่กระทำการใดๆ ที่อาจก่อให้เกิดความเสียหายต่อระบบ</li>
                  <li>การยื่นคำขอผ่านระบบมีผลทางกฎหมายเทียบเท่าการยื่นด้วยตนเอง</li>
                  <li>เอกสารอิเล็กทรอนิกส์ที่ออกโดยระบบมีผลทางกฎหมาย ตาม พ.ร.บ. ธุรกรรมทางอิเล็กทรอนิกส์ พ.ศ. 2544</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">4. ข้อจำกัดความรับผิดชอบ</h2>
                <ul className="list-decimal list-inside space-y-2 ml-2">
                  <li>กรมไม่รับประกันว่าระบบจะทำงานได้อย่างต่อเนื่องตลอดเวลา อาจมีการหยุดให้บริการเพื่อบำรุงรักษา</li>
                  <li>การยื่นคำขอผ่านระบบไม่ได้หมายความว่าคำขอจะได้รับอนุมัติ การพิจารณาเป็นไปตามกฎหมายและระเบียบที่เกี่ยวข้อง</li>
                  <li>กรมไม่รับผิดชอบต่อความเสียหายที่เกิดจากการใช้งานระบบที่ไม่ถูกต้องโดยผู้ใช้บริการ</li>
                  <li>ระยะเวลาในการพิจารณาคำขออาจแตกต่างกันตามประเภทคำขอและความซับซ้อนของแต่ละกรณี</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">5. ค่าธรรมเนียมและการชำระเงิน</h2>
                <ul className="list-decimal list-inside space-y-2 ml-2">
                  <li>ค่าธรรมเนียมเป็นไปตามอัตราที่กำหนดในกฎกระทรวงและระเบียบที่เกี่ยวข้อง</li>
                  <li>การชำระเงินผ่านระบบรองรับ QR Code PromptPay และการผ่อนชำระ (ตามเงื่อนไข)</li>
                  <li>ใบเสร็จรับเงินอิเล็กทรอนิกส์ (e-Receipt) มีผลทางกฎหมายเทียบเท่าใบเสร็จกระดาษ</li>
                  <li>กรณีขอคืนเงิน ให้ดำเนินการตามระเบียบกระทรวงการคลัง</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">6. ทรัพย์สินทางปัญญา</h2>
                <p>เนื้อหา ข้อมูล ซอฟต์แวร์ และส่วนประกอบทั้งหมดของระบบเป็นทรัพย์สินทางปัญญาของกรมป่าไม้ ห้ามทำซ้ำ ดัดแปลง หรือเผยแพร่โดยไม่ได้รับอนุญาต</p>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">7. การแก้ไขข้อกำหนด</h2>
                <p>กรมสงวนสิทธิ์ในการแก้ไขข้อกำหนดและเงื่อนไขนี้ได้ตลอดเวลา โดยจะแจ้งให้ผู้ใช้บริการทราบผ่านระบบ การใช้บริการต่อหลังจากมีการแก้ไขถือว่าผู้ใช้บริการยอมรับข้อกำหนดใหม่</p>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">8. กฎหมายที่ใช้บังคับ</h2>
                <p>ข้อกำหนดนี้อยู่ภายใต้กฎหมายแห่งราชอาณาจักรไทย รวมถึง:</p>
                <ul className="list-disc list-inside space-y-1 ml-2 mt-2">
                  <li>พระราชบัญญัติป่าไม้ พ.ศ. 2484</li>
                  <li>พระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. 2507</li>
                  <li>พระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562</li>
                  <li>พระราชบัญญัติธุรกรรมทางอิเล็กทรอนิกส์ พ.ศ. 2544</li>
                  <li>พระราชบัญญัติว่าด้วยการกระทำความผิดเกี่ยวกับคอมพิวเตอร์ พ.ศ. 2550</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">9. การติดต่อ</h2>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 space-y-1">
                  <p><strong>กรมป่าไม้</strong></p>
                  <p>61 ถนนพหลโยธิน แขวงลาดยาว เขตจตุจักร กรุงเทพมหานคร 10900</p>
                  <p>โทร: 02-561-4292-3</p>
                  <p>สายด่วนกรมป่าไม้: 1310 กด 3</p>
                  <p>อีเมล: contact@forest.go.th</p>
                </div>
              </section>
            </>
          ) : (
            <>
              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">1. Definitions</h2>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li><strong>"System"</strong> refers to the Forest Smart Service platform</li>
                  <li><strong>"Department"</strong> refers to the Royal Forest Department, Ministry of Natural Resources and Environment</li>
                  <li><strong>"User"</strong> refers to any individual or juristic person using the system to submit permit applications</li>
                  <li><strong>"Application"</strong> refers to a permit application for forest area or national forest reserve utilization</li>
                  <li><strong>"Permit"</strong> refers to authorization documents issued by the Royal Forest Department under applicable law</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">2. Scope of Services</h2>
                <p>The system provides online permit application services for forest area and national forest reserve utilization, covering 7 service types:</p>
                <ul className="list-disc list-inside space-y-1 ml-2 mt-2">
                  <li>Section 4(1) Bangkok — Forest area utilization</li>
                  <li>Section 4(1) Regional — Forest area utilization</li>
                  <li>Section 13/1 — Government agency forest reserve use</li>
                  <li>Section 16 — Forest reserve utilization or residence</li>
                  <li>Section 17 — Research and study in forest reserve</li>
                  <li>Section 18 — Passage, road use, and animal grazing</li>
                  <li>Section 20 — Forest plantation in forest reserve</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">3. Terms of Use</h2>
                <ul className="list-decimal list-inside space-y-2 ml-2">
                  <li>Users must provide accurate, complete, and current information.</li>
                  <li>Users must not use false information or forge documents, which is punishable by law.</li>
                  <li>Users must maintain the confidentiality of their account credentials.</li>
                  <li>Users must not perform any actions that may damage the system.</li>
                  <li>Applications submitted through the system have the same legal effect as in-person submissions.</li>
                  <li>Electronic documents issued by the system are legally valid under the Electronic Transactions Act B.E. 2544.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">4. Limitation of Liability</h2>
                <ul className="list-decimal list-inside space-y-2 ml-2">
                  <li>The Department does not guarantee uninterrupted system availability; maintenance downtime may occur.</li>
                  <li>Submitting an application does not guarantee approval; decisions are made per applicable laws and regulations.</li>
                  <li>The Department is not liable for damages resulting from incorrect system usage by users.</li>
                  <li>Processing times may vary by application type and case complexity.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">5. Fees and Payments</h2>
                <ul className="list-decimal list-inside space-y-2 ml-2">
                  <li>Fees are determined by ministerial regulations and applicable rules.</li>
                  <li>The system supports QR Code PromptPay and installment payments (subject to conditions).</li>
                  <li>Electronic receipts (e-Receipts) are legally equivalent to paper receipts.</li>
                  <li>Refund requests follow Ministry of Finance regulations.</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">6. Intellectual Property</h2>
                <p>All content, data, software, and system components are the intellectual property of the Royal Forest Department. Reproduction, modification, or distribution without authorization is prohibited.</p>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">7. Amendment of Terms</h2>
                <p>The Department reserves the right to amend these terms at any time. Users will be notified through the system. Continued use after amendments constitutes acceptance of the new terms.</p>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">8. Governing Law</h2>
                <p>These terms are governed by the laws of the Kingdom of Thailand, including:</p>
                <ul className="list-disc list-inside space-y-1 ml-2 mt-2">
                  <li>Forest Act B.E. 2484 (1941)</li>
                  <li>National Forest Reserve Act B.E. 2507 (1964)</li>
                  <li>Personal Data Protection Act B.E. 2562 (2019)</li>
                  <li>Electronic Transactions Act B.E. 2544 (2001)</li>
                  <li>Computer Crime Act B.E. 2550 (2007)</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">9. Contact</h2>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 space-y-1">
                  <p><strong>Royal Forest Department</strong></p>
                  <p>61 Phaholyothin Road, Ladyao, Chatuchak, Bangkok 10900, Thailand</p>
                  <p>Tel: +66 2-561-4292-3</p>
                  <p>Hotline: 1310 press 3</p>
                  <p>Email: contact@forest.go.th</p>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
