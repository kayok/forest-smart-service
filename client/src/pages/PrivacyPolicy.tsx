import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { ArrowLeft, Shield } from "lucide-react";

const RFD_EMBLEM = "https://files.manuscdn.com/user_upload_by_module/session_file/310419663032538820/NNwaEiSxPEOKskHi.PNG";

export default function PrivacyPolicy() {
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
              <Shield className="h-6 w-6 text-emerald-600" />
              {isTh ? "นโยบายคุ้มครองข้อมูลส่วนบุคคล" : "Privacy Policy"}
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
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">1. บทนำ</h2>
                <p>กรมป่าไม้ กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม (ต่อไปนี้เรียกว่า "กรม") ตระหนักถึงความสำคัญของการคุ้มครองข้อมูลส่วนบุคคลของผู้ใช้บริการ จึงได้จัดทำนโยบายคุ้มครองข้อมูลส่วนบุคคลฉบับนี้ขึ้น เพื่อให้เป็นไปตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA) และกฎหมายที่เกี่ยวข้อง</p>
                <p className="mt-2">นโยบายฉบับนี้ใช้บังคับกับ "ระบบบริการอัจฉริยะกรมป่าไม้" (Forest Smart Service) ซึ่งเป็นระบบยื่นคำขออนุญาตเข้าทำประโยชน์ในเขตป่าและเขตป่าสงวนแห่งชาติแบบออนไลน์</p>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">2. ผู้ควบคุมข้อมูลส่วนบุคคล</h2>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 space-y-1">
                  <p><strong>ชื่อ:</strong> กรมป่าไม้</p>
                  <p><strong>ที่อยู่:</strong> 61 ถนนพหลโยธิน แขวงลาดยาว เขตจตุจักร กรุงเทพมหานคร 10900</p>
                  <p><strong>โทรศัพท์:</strong> 02-561-4292-3</p>
                  <p><strong>เว็บไซต์:</strong> www.forest.go.th</p>
                  <p><strong>อีเมล DPO:</strong> dpo@forest.go.th</p>
                </div>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">3. ข้อมูลส่วนบุคคลที่เก็บรวบรวม</h2>
                <p className="mb-2">กรมเก็บรวบรวมข้อมูลส่วนบุคคลดังต่อไปนี้ เพื่อใช้ในการให้บริการตามภารกิจ:</p>
                <div className="space-y-3">
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200">3.1 ข้อมูลที่ระบุตัวตน</h3>
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      <li>ชื่อ-นามสกุล, คำนำหน้า</li>
                      <li>เลขประจำตัวประชาชน 13 หลัก</li>
                      <li>เลขประจำตัวผู้เสียภาษี (กรณีนิติบุคคล)</li>
                      <li>ที่อยู่ตามทะเบียนบ้าน และที่อยู่ติดต่อ</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200">3.2 ข้อมูลการติดต่อ</h3>
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      <li>หมายเลขโทรศัพท์</li>
                      <li>ที่อยู่อีเมล</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200">3.3 เอกสารประกอบคำขอ</h3>
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      <li>สำเนาบัตรประจำตัวประชาชน</li>
                      <li>สำเนาทะเบียนบ้าน</li>
                      <li>สำเนาโฉนดที่ดิน หรือเอกสารสิทธิ์</li>
                      <li>แผนที่แสดงพื้นที่ขออนุญาต</li>
                      <li>หนังสือมอบอำนาจ (ถ้ามี)</li>
                      <li>เอกสารอื่นๆ ตามประเภทคำขอ</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200">3.4 ข้อมูลทางเทคนิค</h3>
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      <li>IP Address, ข้อมูลเบราว์เซอร์</li>
                      <li>ข้อมูลการเข้าใช้งานระบบ (Log)</li>
                      <li>ข้อมูลพิกัดภูมิศาสตร์ (กรณีใช้แผนที่)</li>
                    </ul>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">4. วัตถุประสงค์ในการเก็บรวบรวมและใช้ข้อมูล</h2>
                <ul className="list-decimal list-inside space-y-2 ml-2">
                  <li>เพื่อดำเนินการตามคำขออนุญาตเข้าทำประโยชน์ในเขตป่าและเขตป่าสงวนแห่งชาติ ตามพระราชบัญญัติป่าไม้ พ.ศ. 2484 และพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. 2507</li>
                  <li>เพื่อตรวจสอบคุณสมบัติและความถูกต้องของผู้ยื่นคำขอ</li>
                  <li>เพื่อติดต่อสื่อสารเกี่ยวกับสถานะคำขอ การแจ้งเตือน และการนัดหมาย</li>
                  <li>เพื่อออกใบอนุญาตและเอกสารที่เกี่ยวข้อง</li>
                  <li>เพื่อการชำระค่าธรรมเนียม ค่าภาคหลวง และค่าบำรุงป่า</li>
                  <li>เพื่อจัดทำสถิติ รายงาน และวิเคราะห์ข้อมูลเชิงนโยบาย (โดยไม่ระบุตัวบุคคล)</li>
                  <li>เพื่อปฏิบัติตามกฎหมายและระเบียบที่เกี่ยวข้อง</li>
                  <li>เพื่อปรับปรุงคุณภาพการให้บริการของระบบ</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">5. ฐานทางกฎหมายในการประมวลผลข้อมูล</h2>
                <ul className="list-disc list-inside space-y-2 ml-2">
                  <li><strong>การปฏิบัติตามกฎหมาย (Legal Obligation):</strong> พ.ร.บ. ป่าไม้ พ.ศ. 2484, พ.ร.บ. ป่าสงวนแห่งชาติ พ.ศ. 2507</li>
                  <li><strong>การปฏิบัติหน้าที่เพื่อประโยชน์สาธารณะ (Public Task):</strong> ภารกิจการอนุญาตและกำกับดูแลการใช้ประโยชน์พื้นที่ป่า</li>
                  <li><strong>ความยินยอม (Consent):</strong> สำหรับข้อมูลที่ไม่จำเป็นตามกฎหมายโดยตรง เช่น การแจ้งเตือนทางอีเมล</li>
                  <li><strong>สัญญา (Contract):</strong> สำหรับการให้บริการตามคำขอของผู้ใช้</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">6. การเปิดเผยข้อมูลส่วนบุคคล</h2>
                <p className="mb-2">กรมอาจเปิดเผยข้อมูลส่วนบุคคลแก่บุคคลหรือหน่วยงานดังต่อไปนี้:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>หน่วยงานภายในกรมป่าไม้ที่เกี่ยวข้องกับการพิจารณาคำขอ</li>
                  <li>สำนักจัดการทรัพยากรป่าไม้ (สจป.) ในพื้นที่</li>
                  <li>คณะกรรมการพิจารณาคำขอตามกฎหมาย</li>
                  <li>หน่วยงานราชการอื่นที่เกี่ยวข้อง เช่น กรมที่ดิน กรมพัฒนาธุรกิจการค้า</li>
                  <li>หน่วยงานบังคับใช้กฎหมาย ตามคำสั่งศาลหรือกฎหมายกำหนด</li>
                </ul>
                <p className="mt-2 font-medium text-gray-800 dark:text-gray-200">กรมจะไม่ขาย แลกเปลี่ยน หรือเปิดเผยข้อมูลส่วนบุคคลแก่บุคคลภายนอกเพื่อวัตถุประสงค์ทางการค้า</p>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">7. ระยะเวลาการเก็บรักษาข้อมูล</h2>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>ข้อมูลคำขอและใบอนุญาต: ตลอดอายุใบอนุญาต + 10 ปี</li>
                  <li>ข้อมูลการชำระเงิน: 10 ปี ตามกฎหมายการเงินการคลัง</li>
                  <li>ข้อมูลบันทึกการเข้าใช้งาน (Log): 2 ปี</li>
                  <li>ข้อมูลที่ไม่จำเป็นจะถูกลบหรือทำให้ไม่สามารถระบุตัวบุคคลได้</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">8. มาตรการรักษาความปลอดภัย</h2>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>การเข้ารหัสข้อมูลระหว่างการส่ง (TLS/SSL)</li>
                  <li>การควบคุมการเข้าถึงตามบทบาท (Role-Based Access Control)</li>
                  <li>การบันทึก Audit Log ทุกการกระทำที่สำคัญ</li>
                  <li>การสำรองข้อมูลอย่างสม่ำเสมอ</li>
                  <li>ลายเซ็นดิจิทัลสำหรับเอกสารสำคัญ</li>
                  <li>การทดสอบความปลอดภัยระบบเป็นระยะ</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">9. สิทธิของเจ้าของข้อมูล</h2>
                <p className="mb-2">ท่านมีสิทธิตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 ดังนี้:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li><strong>สิทธิในการเข้าถึง:</strong> ขอดูข้อมูลส่วนบุคคลของท่านที่กรมเก็บรวบรวม</li>
                  <li><strong>สิทธิในการแก้ไข:</strong> ขอแก้ไขข้อมูลส่วนบุคคลที่ไม่ถูกต้องหรือไม่ครบถ้วน</li>
                  <li><strong>สิทธิในการลบ:</strong> ขอลบข้อมูลส่วนบุคคล (ภายใต้เงื่อนไขที่กฎหมายกำหนด)</li>
                  <li><strong>สิทธิในการโอนย้าย:</strong> ขอรับข้อมูลในรูปแบบที่อ่านได้ด้วยเครื่อง</li>
                  <li><strong>สิทธิในการคัดค้าน:</strong> คัดค้านการประมวลผลข้อมูลในบางกรณี</li>
                  <li><strong>สิทธิในการระงับ:</strong> ขอระงับการใช้ข้อมูลชั่วคราว</li>
                  <li><strong>สิทธิในการถอนความยินยอม:</strong> ถอนความยินยอมที่เคยให้ไว้ได้ตลอดเวลา</li>
                  <li><strong>สิทธิในการร้องเรียน:</strong> ร้องเรียนต่อคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">10. การติดต่อ</h2>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 space-y-1">
                  <p><strong>เจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (DPO)</strong></p>
                  <p>กรมป่าไม้ กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม</p>
                  <p>61 ถนนพหลโยธิน แขวงลาดยาว เขตจตุจักร กรุงเทพมหานคร 10900</p>
                  <p>โทร: 02-561-4292-3 ต่อ 5555</p>
                  <p>อีเมล: dpo@forest.go.th</p>
                </div>
              </section>
            </>
          ) : (
            <>
              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">1. Introduction</h2>
                <p>The Royal Forest Department (RFD), Ministry of Natural Resources and Environment (hereinafter "the Department"), recognizes the importance of protecting the personal data of service users. This Privacy Policy has been established in compliance with the Personal Data Protection Act B.E. 2562 (2019) (PDPA) and related regulations.</p>
                <p className="mt-2">This policy applies to the "Forest Smart Service" system, an online platform for submitting applications for forest area and national forest reserve utilization permits.</p>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">2. Data Controller</h2>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 space-y-1">
                  <p><strong>Name:</strong> Royal Forest Department</p>
                  <p><strong>Address:</strong> 61 Phaholyothin Road, Ladyao, Chatuchak, Bangkok 10900, Thailand</p>
                  <p><strong>Telephone:</strong> +66 2-561-4292-3</p>
                  <p><strong>Website:</strong> www.forest.go.th</p>
                  <p><strong>DPO Email:</strong> dpo@forest.go.th</p>
                </div>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">3. Personal Data Collected</h2>
                <p className="mb-2">The Department collects the following personal data for service delivery:</p>
                <div className="space-y-3">
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200">3.1 Identity Information</h3>
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      <li>Full name and title</li>
                      <li>13-digit National ID number</li>
                      <li>Tax ID number (for juristic persons)</li>
                      <li>Registered and contact addresses</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200">3.2 Contact Information</h3>
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      <li>Phone number</li>
                      <li>Email address</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200">3.3 Application Documents</h3>
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      <li>ID card copy</li>
                      <li>House registration copy</li>
                      <li>Land title deed or rights documents</li>
                      <li>Area maps</li>
                      <li>Power of Attorney (if applicable)</li>
                      <li>Other documents per application type</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200">3.4 Technical Data</h3>
                    <ul className="list-disc list-inside ml-4 mt-1 space-y-1">
                      <li>IP Address, browser information</li>
                      <li>System access logs</li>
                      <li>Geographic coordinates (when using maps)</li>
                    </ul>
                  </div>
                </div>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">4. Purpose of Data Collection and Use</h2>
                <ul className="list-decimal list-inside space-y-2 ml-2">
                  <li>To process permit applications for forest area and national forest reserve utilization under the Forest Act B.E. 2484 and the National Forest Reserve Act B.E. 2507</li>
                  <li>To verify applicant qualifications and information accuracy</li>
                  <li>To communicate regarding application status, notifications, and appointments</li>
                  <li>To issue permits and related documents</li>
                  <li>To process fees, royalties, and forest maintenance charges</li>
                  <li>To compile statistics, reports, and policy analysis (anonymized)</li>
                  <li>To comply with applicable laws and regulations</li>
                  <li>To improve system service quality</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">5. Legal Basis for Processing</h2>
                <ul className="list-disc list-inside space-y-2 ml-2">
                  <li><strong>Legal Obligation:</strong> Forest Act B.E. 2484, National Forest Reserve Act B.E. 2507</li>
                  <li><strong>Public Task:</strong> Forest area permit authorization and oversight mission</li>
                  <li><strong>Consent:</strong> For non-legally required data such as email notifications</li>
                  <li><strong>Contract:</strong> For service delivery per user request</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">6. Data Disclosure</h2>
                <p className="mb-2">The Department may disclose personal data to:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Internal RFD units involved in application processing</li>
                  <li>Regional Forest Resource Management Offices</li>
                  <li>Legal review committees</li>
                  <li>Related government agencies (e.g., Department of Lands, DBD)</li>
                  <li>Law enforcement agencies pursuant to court orders or legal requirements</li>
                </ul>
                <p className="mt-2 font-medium text-gray-800 dark:text-gray-200">The Department will not sell, exchange, or disclose personal data to external parties for commercial purposes.</p>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">7. Data Retention Period</h2>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Application and permit data: Duration of permit + 10 years</li>
                  <li>Payment data: 10 years per financial regulations</li>
                  <li>System access logs: 2 years</li>
                  <li>Unnecessary data will be deleted or anonymized</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">8. Security Measures</h2>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>Data encryption in transit (TLS/SSL)</li>
                  <li>Role-Based Access Control (RBAC)</li>
                  <li>Comprehensive Audit Logging</li>
                  <li>Regular data backups</li>
                  <li>Digital signatures for important documents</li>
                  <li>Periodic security testing</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">9. Data Subject Rights</h2>
                <p className="mb-2">Under the PDPA, you have the following rights:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li><strong>Right of Access:</strong> Request to view your personal data</li>
                  <li><strong>Right to Rectification:</strong> Request correction of inaccurate data</li>
                  <li><strong>Right to Erasure:</strong> Request deletion (subject to legal conditions)</li>
                  <li><strong>Right to Portability:</strong> Request data in machine-readable format</li>
                  <li><strong>Right to Object:</strong> Object to processing in certain cases</li>
                  <li><strong>Right to Restriction:</strong> Request temporary suspension of data use</li>
                  <li><strong>Right to Withdraw Consent:</strong> Withdraw consent at any time</li>
                  <li><strong>Right to Complain:</strong> File a complaint with the Personal Data Protection Committee</li>
                </ul>
              </section>

              <section>
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">10. Contact</h2>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 space-y-1">
                  <p><strong>Data Protection Officer (DPO)</strong></p>
                  <p>Royal Forest Department, Ministry of Natural Resources and Environment</p>
                  <p>61 Phaholyothin Road, Ladyao, Chatuchak, Bangkok 10900, Thailand</p>
                  <p>Tel: +66 2-561-4292-3 ext. 5555</p>
                  <p>Email: dpo@forest.go.th</p>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
