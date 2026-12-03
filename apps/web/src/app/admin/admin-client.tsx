'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { adminApi } from '../../lib/admin-api';
import { LanguageSwitch } from '@/components/language-switch';
import type { Locale } from '@/lib/i18n/server';
import { mapSubmissionList, type Submission, type Status } from './submission-mapping';
import { scoreProblem } from './review-scores';
import { createSingleFlight } from './single-flight';
import { isReviewable } from './review-status';
import { validReason } from './reason-validation';
import { filterSubmissions } from './submission-filter';
import { createContext, useContext } from 'react';

const adminVi: Record<string, string> = {
  "ENVIRONMENT NOT VERIFIED": "MÔI TRƯỜNG CHƯA XÁC MINH",
  "Demo policy: funding execution locked": "Chính sách demo: giải ngân bị khóa",
  "MVP · Mixed data sources": "MVP · Nguồn dữ liệu hỗn hợp",
  "Submissions loaded from API": "Hồ sơ game tải từ API",
  "The API returns up to 100 submissions. Counts and filters reflect only the loaded results.": "API trả về tối đa 100 hồ sơ. Số đếm và bộ lọc chỉ áp dụng cho các hồ sơ đã tải.",
  "Prototype data: safety reports, milestones, audit events and governance controls are simulated, even when submissions use the API.": "Dữ liệu mẫu: báo cáo an toàn, cột mốc, nhật ký và kiểm soát quản trị được mô phỏng, kể cả khi hồ sơ game dùng API.",
  "Project: Brain Quest": "Dự án: Brain Quest",
  "Science · Biology": "Khoa học · Sinh học",
  "Technology · Coding": "Công nghệ · Lập trình",
  "Financial literacy": "Kiến thức tài chính",
  "Game chat: Team Mission": "Trò chuyện trong game: Team Mission",
  "Game asset: Brain Quest": "Tài nguyên game: Brain Quest",
  "Creator update": "Cập nhật của nhà sáng tạo",
  "Success": "Thành công",
  "Blocked": "Đã chặn",
  "Milestone accepted in demo. No disbursement.": "Đã chấp nhận cột mốc trong demo. Không giải ngân.",
  "Changes requested in demo.": "Đã yêu cầu chỉnh sửa trong demo.",
  "Dashboard": "Tổng quan",
  "Game Review Queue": "Hàng đợi thẩm định game",
  "Publish Approval": "Phê duyệt xuất bản",
  "Reports & Safety": "Báo cáo và an toàn",
  "Projects & Milestones": "Dự án và cột mốc",
  "Audit Log": "Nhật ký kiểm toán",
  "Settings & Flags": "Cài đặt và cờ tính năng",
  "Settings & Feature Flags": "Cài đặt và cờ tính năng",
  "OVERVIEW": "TỔNG QUAN",
  "CURATION": "THẨM ĐỊNH",
  "GOVERNANCE": "QUẢN TRỊ",
  "CONTROL CENTER": "TRUNG TÂM ĐIỀU HÀNH",
  "Funding execution: LOCKED": "Giải ngân: ĐÃ KHÓA",
  "MVP · Local demo data": "MVP · Dữ liệu demo cục bộ",
  "REVIEWER VIEW": "GÓC NHÌN NGƯỜI THẨM ĐỊNH",
  "OPERATIONS OVERVIEW": "TỔNG QUAN VẬN HÀNH",
  "Good evening, Admin": "Xin chào, quản trị viên",
  "Open review queue": "Mở hàng đợi thẩm định",
  "Pending submissions": "Hồ sơ đang chờ",
  "Needs reviewer action": "Cần người thẩm định xử lý",
  "Safety reports": "Báo cáo an toàn",
  "1 high severity": "1 mức nghiêm trọng cao",
  "Milestones to review": "Cột mốc cần thẩm định",
  "2 due this week": "2 đến hạn tuần này",
  "Funding execution": "Giải ngân",
  "LOCKED": "ĐÃ KHÓA",
  "MVP policy enforced": "Áp dụng chính sách MVP",
  "Review tasks": "Hồ sơ cần thẩm định",
  "No submissions awaiting review.": "Không có hồ sơ đang chờ thẩm định.",
  "Queue snapshot": "Ảnh chụp hàng đợi",
  "Governance controls": "Kiểm soát quản trị",
  "Healthy": "Bình thường",
  "Launchpad payment execution": "Thanh toán Launchpad",
  "MVP hard lock": "Khóa cứng trong MVP",
  "OFF": "TẮT",
  "ON": "BẬT",
  "Token / investment issuance": "Phát hành token / đầu tư",
  "No routes or contracts exposed": "Không mở route hay hợp đồng",
  "XP ledger mutation": "Thay đổi sổ XP",
  "Append-only DB policy": "Chính sách cơ sở dữ liệu chỉ nối thêm",
  "Reviewer conflict gate": "Kiểm tra xung đột lợi ích",
  "Required before decision": "Bắt buộc trước quyết định",
  "CURATION / SUBMISSIONS": "THẨM ĐỊNH / HỒ SƠ",
  "Reviewer workspace": "Không gian thẩm định",
  "Search game or studio…": "Tìm game hoặc studio…",
  "Search submissions": "Tìm hồ sơ",
  "Submission results": "Kết quả tìm hồ sơ",
  "Filter status": "Lọc trạng thái",
  "All statuses": "Tất cả trạng thái",
  "In Review": "Đang thẩm định",
  "Unknown": "Không rõ",
  "Changes Requested": "Yêu cầu chỉnh sửa",
  "Approved": "Đã duyệt",
  "Published": "Đã xuất bản",
  "Rejected": "Đã từ chối",
  "Accepted": "Đã chấp nhận",
  "Under review": "Đang xem xét",
  "High": "Cao",
  "Normal": "Bình thường",
  "Open": "Mở",
  "Assigned": "Đã phân công",
  "Planned": "Dự kiến",
  "Verified": "Đã xác minh",
  "Enabled": "Đã bật",
  "DISABLED": "ĐÃ TẮT",
  "ENABLED": "ĐÃ BẬT",
  "No submissions match this filter.": "Không có hồ sơ phù hợp với bộ lọc.",
  "REVIEW WORKBENCH": "BÀN THẨM ĐỊNH",
  "LEARNING OBJECTIVE": "MỤC TIÊU HỌC TẬP",
  "Education & UX rubric": "Tiêu chí giáo dục và trải nghiệm",
  "Score 1–5 (required)": "Điểm 1–5 (bắt buộc)",
  "Scores are a local draft until a decision is saved; reloading clears unsaved scores.": "Điểm là bản nháp cục bộ đến khi lưu quyết định; tải lại trang sẽ xóa điểm chưa lưu.",
  "Safety & compliance checklist": "Danh sách an toàn và tuân thủ",
  "All mandatory": "Tất cả đều bắt buộc",
  "Accept": "Chấp nhận",
  "Request changes": "Yêu cầu chỉnh sửa",
  "Reject": "Từ chối",
  "Select a submission.": "Chọn một hồ sơ.",
  "The selected submission is outside the current filter. Clear the filter or choose another submission.": "Hồ sơ đã chọn không nằm trong bộ lọc hiện tại. Hãy xóa bộ lọc hoặc chọn hồ sơ khác.",
  "Select score": "Chọn điểm",
  "This submission cannot be reviewed in its current status.": "Không thể thẩm định hồ sơ ở trạng thái hiện tại.",
  "Learning objective clarity": "Mục tiêu học tập rõ ràng",
  "Content accuracy": "Độ chính xác nội dung",
  "Age appropriateness": "Phù hợp độ tuổi",
  "Gameplay & feedback": "Cách chơi và phản hồi",
  "Accessibility": "Khả năng tiếp cận",
  "IP ownership declaration received": "Đã nhận khai báo quyền sở hữu trí tuệ",
  "Safety metadata completed": "Đã hoàn thành metadata an toàn",
  "No third-party tracker in build": "Không có trình theo dõi bên thứ ba trong bản build",
  "Build hash and malware scan verified": "Đã xác minh mã băm và quét mã độc",
  "CURATION / SECOND-LEVEL CONTROL": "THẨM ĐỊNH / KIỂM SOÁT CẤP HAI",
  "Submission": "Hồ sơ",
  "Studio": "Studio",
  "Reviewer": "Người thẩm định",
  "Review status": "Trạng thái thẩm định",
  "Publish action": "Thao tác xuất bản",
  "Publish version": "Xuất bản phiên bản",
  "No approved submissions waiting for publication.": "Không có hồ sơ đã duyệt đang chờ xuất bản.",
  "TRUST & SAFETY": "TIN CẬY VÀ AN TOÀN",
  "Report": "Báo cáo",
  "Target": "Đối tượng",
  "Severity": "Mức độ",
  "Status": "Trạng thái",
  "Action": "Thao tác",
  "Review": "Xem xét",
  "LAUNCHPAD WORKFLOW": "QUY TRÌNH LAUNCHPAD",
  "Financial execution locked": "Giải ngân đã khóa",
  "Public showcase": "Trưng bày công khai",
  "Accept evidence": "Chấp nhận bằng chứng",
  "Milestone verification does not trigger payment or automatic disbursement.": "Xác minh cột mốc không kích hoạt thanh toán hoặc giải ngân tự động.",
  "Version timeline": "Dòng thời gian phiên bản",
  "Version-linked": "Theo phiên bản",
  "Evidence and acceptance criteria linked to this version.": "Bằng chứng và tiêu chí chấp nhận gắn với phiên bản này.",
  "Time": "Thời gian",
  "Actor": "Người thực hiện",
  "Object": "Đối tượng",
  "Result": "Kết quả",
  "PLATFORM CONTROLS": "KIỂM SOÁT NỀN TẢNG",
  "Locked by deployment and database policy for MVP": "Được khóa bởi chính sách triển khai và cơ sở dữ liệu MVP",
  "Non-binding interest only": "Chỉ đăng ký quan tâm không ràng buộc",
  "Client cannot assign XP": "Client không thể cấp XP",
  "Review and publish use separate permissions": "Thẩm định và xuất bản dùng quyền riêng biệt",
  "Connected · data loaded from API": "Đã kết nối · dữ liệu tải từ API",
  "API unavailable; demo data shown.": "API không khả dụng; đang hiển thị dữ liệu demo.",
  "Invalid submissions response.": "Dữ liệu hồ sơ từ API không hợp lệ.",
  "Could not connect to the Admin API.": "Không thể kết nối tới API quản trị.",
  "Admin API request failed.": "Yêu cầu tới API quản trị không thành công.",
  "Recorded (demo)": "Đã ghi nhận (demo)"
};
const adminEn: Record<string, string> = {
  "Game giải đố về não bộ và hệ thần kinh; 4 learning objectives.": "A puzzle game about the brain and nervous system; 4 learning objectives.",
  "Người chơi phân biệt được 3 vùng chức năng cơ bản của não.": "Players distinguish three basic functional regions of the brain.",
  "Game học tư duy lập trình qua câu đố kéo-thả.": "A game teaching programming thinking through drag-and-drop puzzles.",
  "Người chơi xây chuỗi lệnh có điều kiện và vòng lặp.": "Players build sequences of commands with conditions and loops.",
  "Mô phỏng lập ngân sách và ra quyết định chi tiêu.": "A budgeting and spending decision simulation.",
  "Người chơi phân biệt chi phí cố định và biến đổi.": "Players distinguish fixed and variable costs.",

  "Tình trạng kiểm duyệt, an toàn cộng đồng và Launchpad.": "Curation, community safety and Launchpad status.",
  "Đánh giá chất lượng giáo dục, trải nghiệm, quyền IP và an toàn trước khi xuất bản.": "Assess educational quality, experience, intellectual property and safety before publication.",
  "Reviewer phải khai báo xung đột lợi ích. Publish là quyền riêng của approver độc lập.": "Reviewers must declare conflicts of interest. Publication is reserved for an independent approver.",
  "Tôi xác nhận không có xung đột lợi ích với studio/dự án này.": "I confirm that I have no conflict of interest with this studio or project.",
  "Quyết định chỉ thay đổi dữ liệu demo trong trình duyệt; chưa gọi API.": "Decisions only change demo data in the browser; no API is called.",
  "Chỉ approver độc lập mới được đưa phiên bản đã duyệt vào catalog. Reviewer và creator không thể tự publish.": "Only an independent approver can publish an approved version. Reviewers and creators cannot publish their own work.",
  "MVP demo: production cần kiểm tra user ID, role và scope ở backend; không cho phép self-approval.": "MVP demo: production must verify user ID, role and scope on the backend; self-approval is prohibited.",
  "Tiếp nhận, phân loại, xử lý và lưu vết các báo cáo.": "Receive, classify, resolve and record reports.",
  "Xác minh bằng chứng theo version. Public showcase không có nghĩa là đã huy động vốn.": "Verify evidence by version. Public showcase does not imply funding has been raised.",
  "Nhật ký mô phỏng append-only. Bản MVP này lưu state tại client; production phải ghi audit ở backend.": "Simulated append-only log. This MVP stores state in the client; production must record audit events on the backend.",
  "Các cờ nhạy cảm chỉ đọc trong prototype; không có thao tác bật funding.": "Sensitive flags are read-only in this prototype; funding cannot be enabled here.",
  "Đang kiểm tra kết nối API…": "Checking API connection…",
  "Thiếu NEXT_PUBLIC_GAME9K_API_URL; Admin chưa kết nối API.": "NEXT_PUBLIC_GAME9K_API_URL is missing; Admin is not connected to the API.",
  "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.": "Your session has expired. Please sign in again.",
  "Xác nhận không có xung đột lợi ích trước khi quyết định.": "Confirm there is no conflict of interest before deciding.",
  "Hoàn thành checklist an toàn trước khi quyết định.": "Complete the safety checklist before deciding.",
  "Không thể Accept: có rubric dưới ngưỡng 3/5.": "Cannot accept: a rubric score is below 3/5.",
  "Hãy chọn điểm cho cả năm tiêu chí trước khi quyết định.": "Choose scores for all five criteria before deciding.",
  "Ghi lý do hoặc bằng chứng (10–2000 ký tự):": "Enter a reason or evidence (10–2000 characters):",
  "Lý do thẩm định phải có từ 10 đến 2000 ký tự.": "The review reason must contain 10–2000 characters.",
  "Không lưu được review.": "Could not save the review.",
  "Chỉ phiên bản đã được duyệt mới có thể publish.": "Only an approved version can be published.",
  "Lý do xuất bản (10–1000 ký tự):": "Publication rationale (10–1000 characters):",
  "Lý do xuất bản phải có từ 10 đến 1000 ký tự.": "The publication rationale must contain 10–1000 characters.",
  "Không publish được.": "Could not publish.",
  "Đã mở hồ sơ báo cáo mẫu.": "Opened a sample report."
};
const LocaleContext = createContext<Locale>('vi');
function localize(locale: Locale, value: string) { return (locale === 'vi' ? adminVi[value] : adminEn[value]) ?? value; }
function useAdminText() { const locale = useContext(LocaleContext); return (value: string) => localize(locale, value); }

type View = 'overview' | 'reviews' | 'publishing' | 'safety' | 'projects' | 'audit' | 'settings';
type Audit = { time: string; actor: string; action: string; target: string; result: string };

const initial: Submission[] = [
  { id: 'S-908', title: 'Brain Quest', studio: 'BrightPath Games', subject: 'Science · Biology', age: '9–12', status: 'In Review', summary: 'Game giải đố về não bộ và hệ thần kinh; 4 learning objectives.', objective: 'Người chơi phân biệt được 3 vùng chức năng cơ bản của não.', scores: [null, null, null, null, null] },
  { id: 'S-905', title: 'Code Creator', studio: 'PixelSeed Studio', subject: 'Technology · Coding', age: '12–15', status: 'Changes Requested', summary: 'Game học tư duy lập trình qua câu đố kéo-thả.', objective: 'Người chơi xây chuỗi lệnh có điều kiện và vòng lặp.', scores: [null, null, null, null, null] },
  { id: 'S-901', title: 'Money Master', studio: 'NorthStar Lab', subject: 'Financial literacy', age: '15+', status: 'In Review', summary: 'Mô phỏng lập ngân sách và ra quyết định chi tiêu.', objective: 'Người chơi phân biệt chi phí cố định và biến đổi.', scores: [null, null, null, null, null] },
];

const rubric = ['Learning objective clarity', 'Content accuracy', 'Age appropriateness', 'Gameplay & feedback', 'Accessibility'];
const checklist = ['IP ownership declaration received', 'Safety metadata completed', 'No third-party tracker in build', 'Build hash and malware scan verified'];
const nav: { id: View; label: string; icon: string; group: string }[] = [
  { id: 'overview', label: 'Dashboard', icon: '▦', group: 'OVERVIEW' },
  { id: 'reviews', label: 'Game Review Queue', icon: '◈', group: 'CURATION' },
  { id: 'publishing', label: 'Publish Approval', icon: '✓', group: 'CURATION' },
  { id: 'safety', label: 'Reports & Safety', icon: '⚑', group: 'CURATION' },
  { id: 'projects', label: 'Projects & Milestones', icon: '◇', group: 'LAUNCHPAD' },
  { id: 'audit', label: 'Audit Log', icon: '≡', group: 'GOVERNANCE' },
  { id: 'settings', label: 'Settings & Flags', icon: '▣', group: 'GOVERNANCE' },
];
const labels: Record<View, string> = { overview: 'Dashboard', reviews: 'Game Review Queue', publishing: 'Publish Approval', safety: 'Reports & Safety', projects: 'Projects & Milestones', audit: 'Audit Log', settings: 'Settings & Flags' };

function StatusPill({ status }: { status: string }) {
  const tr = useAdminText();
  const kind = status === 'Approved' || status === 'Published' || status === 'Accepted' ? 'green' : status === 'In Review' ? 'blue' : status === 'Changes Requested' || status === 'Under review' ? 'amber' : status === 'Rejected' || status === 'High' ? 'red' : 'gray';
  return <span className={`pill ${kind}`}>{tr(status)}</span>;
}

export function AdminPage({ locale }: { locale: Locale }) {
  return <LocaleContext.Provider value={locale}><AdminContent locale={locale} /></LocaleContext.Provider>;
}

function AdminContent({ locale }: { locale: Locale }) {
  const tr = (value: string) => localize(locale, value);
  const [view, setView] = useState<View>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [items, setItems] = useState<Submission[]>([]);
  const [selected, setSelected] = useState('S-908');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [noConflict, setNoConflict] = useState(false);
  const [scores, setScores] = useState<(number | null)[]>([null, null, null, null, null]);
  const [audit, setAudit] = useState<Audit[]>([
    { time: '21:14:02', actor: 'reviewer.03', action: 'review.assigned', target: 'submission:S-908', result: 'Success' },
    { time: '20:48:31', actor: 'admin.01', action: 'project.display_approved', target: 'project:P-101', result: 'Success' },
    { time: '20:05:12', actor: 'system', action: 'funding.execution_check', target: 'environment:staging', result: 'Blocked' },
  ]);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (toastTimer.current !== null) clearTimeout(toastTimer.current); }, []);
  const [milestone, setMilestone] = useState('Under review');
  const [apiConnected, setApiConnected] = useState(false);
  const [apiLoading, setApiLoading] = useState(true);
  const [mutationPending, setMutationPending] = useState(false);
  const [mutationLock] = useState(() => createSingleFlight(setMutationPending));
  const [apiMessage, setApiMessage] = useState('Đang kiểm tra kết nối API…');

  useEffect(() => {
    const controller = new AbortController();
    setApiLoading(true);
    setItems([]);
    setApiMessage('Đang kiểm tra kết nối API…');
    adminApi<unknown>('/submissions', { signal: controller.signal })
      .then((payload) => {
        if (controller.signal.aborted) return;
        const mapped = mapSubmissionList(payload, locale);
        setItems(mapped);
        if (mapped[0]) { setSelected(mapped[0].id); setScores(mapped[0].scores); }
        setApiConnected(true);
        setApiMessage('Submissions loaded from API');
        setApiLoading(false);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setApiConnected(false);
        setItems(initial);
        setSelected(initial[0].id);
        setScores(initial[0].scores);
        setApiLoading(false);
        setApiMessage(error instanceof Error ? error.message : 'API unavailable; demo data shown.');
      });
    return () => controller.abort();
  }, [locale]);

  const pendingReviews = items.filter((item) => isReviewable(item.status));
  const filtered = useMemo(() => filterSubmissions(items, filter, search), [items, filter, search]);
  const selectedItem = items.find((item) => item.id === selected);
  const active = filtered.find((item) => item.id === selected);
  const reviewDisabled = mutationPending || !active || !isReviewable(active.status);

  function notify(message: string) {
    if (toastTimer.current !== null) clearTimeout(toastTimer.current);
    setToast(tr(message));
    toastTimer.current = setTimeout(() => { setToast(''); toastTimer.current = null; }, 2800);
  }
  function record(action: string, target: string, result = 'Recorded (demo)') {
    setAudit((current) => [{ time: new Date().toLocaleTimeString('vi-VN'), actor: 'admin.demo', action, target, result }, ...current]);
  }
  async function decide(action: 'accept' | 'changes' | 'reject') {
    if (!active || mutationLock.isBusy()) return;
    if (!isReviewable(active.status)) return notify('This submission cannot be reviewed in its current status.');
    if (!noConflict) return notify('Xác nhận không có xung đột lợi ích trước khi quyết định.');
    if (!checklist.every((_, index) => checks[`${active.id}-${index}`])) return notify('Hoàn thành checklist an toàn trước khi quyết định.');
    const scoreError = scoreProblem(scores, action);
    if (scoreError === 'incomplete') return notify('Hãy chọn điểm cho cả năm tiêu chí trước khi quyết định.');
    if (scoreError === 'below-threshold') return notify('Không thể Accept: có rubric dưới ngưỡng 3/5.');
    const response = window.prompt(tr("Ghi lý do hoặc bằng chứng (10–2000 ký tự):"));
    if (response === null) return;
    const reason = response.trim();
    if (!validReason(reason, 'review')) return notify('Lý do thẩm định phải có từ 10 đến 2000 ký tự.');
    const status: Status = action === 'accept' ? 'Approved' : action === 'reject' ? 'Rejected' : 'Changes Requested';
    if (apiConnected) {
      const decision = action === 'accept' ? 'accept' : action === 'reject' ? 'reject' : 'request_changes';
      try {
        const started = await mutationLock.run(() => adminApi(`/submissions/${encodeURIComponent(active.id)}/review`, { method: 'POST', body: JSON.stringify({
          decision, reason, conflict_declared: true,
          scores: { learning_objective: scores[0], content_accuracy: scores[1], age_appropriateness: scores[2], gameplay_feedback: scores[3], accessibility: scores[4] },
          checklist: { ip_ownership: true, safety_metadata: true, tracker_review: true, build_scan: true },
        }) }));
        if (!started) return;
      } catch (error) { return notify(error instanceof Error ? error.message : 'Không lưu được review.'); }
    }
    // A saved decision completes this draft. Require fresh scores and declarations
    // for any subsequent review, but retain them when a request fails.
    const emptyScores = [null, null, null, null, null];
    setItems((current) => current.map((item) => item.id === active.id ? { ...item, status, scores: emptyScores, reviewer: apiConnected ? undefined : 'reviewer.demo' } : item));
    setScores(emptyScores);
    setChecks((current) => {
      const remaining = { ...current };
      checklist.forEach((_, index) => { delete remaining[`${active.id}-${index}`]; });
      return remaining;
    });
    setNoConflict(false);
    record(`review.${action}`, `submission:${active.id}`);
    notify(apiConnected ? (locale === "en" ? `Decision saved for ${active.title}.` : `Đã lưu quyết định cho ${active.title}.`) : (locale === "en" ? `Demo decision saved for ${active.title}.` : `Đã lưu quyết định demo cho ${active.title}.`));
  }
  async function publish(item: Submission) {
    if (mutationLock.isBusy()) return;
    if (item.status !== 'Approved') return notify('Chỉ phiên bản đã được duyệt mới có thể publish.');
    if (apiConnected) {
      const response = window.prompt(tr("Lý do xuất bản (10–1000 ký tự):"));
      if (response === null) return;
      const reason = response.trim();
      if (!validReason(reason, 'publication')) return notify('Lý do xuất bản phải có từ 10 đến 1000 ký tự.');
      try { if (!await mutationLock.run(() => adminApi(`/submissions/${encodeURIComponent(item.id)}/publish`, { method: 'POST', body: JSON.stringify({ reason }) }))) return; }
      catch (error) { return notify(error instanceof Error ? error.message : 'Không publish được.'); }
    }
    setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: 'Published' } : entry));
    record('game.version_published', `submission:${item.id}`);
    notify(apiConnected ? (locale === "en" ? `${item.title} published.` : `Đã xuất bản ${item.title}.`) : (locale === "en" ? `${item.title} published in demo data.` : `${item.title} đã publish trong dữ liệu demo.`));
  }
  function updateScore(index: number, value: number) {
    if (!active) return;
    setScores((current) => current.map((score, i) => i === index ? value : score));
    setItems((current) => current.map((item) => item.id === active.id
      ? { ...item, scores: item.scores.map((score, i) => i === index ? value : score) }
      : item));
  }
  function selectItem(item: Submission) {
    setSelected(item.id);
    setScores([...item.scores]);
    setNoConflict(false);
  }

  return (
    <main className="admin-shell">
      <a className="admin-skip-link" href="#admin-main-content">{locale === 'en' ? 'Skip to content' : 'Chuyển đến nội dung'}</a>
      <aside className="sidebar">
        <a className="brand" href="/"><span className="brand-mark">G9</span><span>GAME9K<small>{tr("CONTROL CENTER")}</small></span></a>
        <div className="env">{tr("ENVIRONMENT NOT VERIFIED")}<strong>{tr("Demo policy: funding execution locked")}</strong></div>
        <button type="button" className="admin-menu-toggle" aria-controls="admin-navigation" aria-expanded={mobileNavOpen} onClick={() => setMobileNavOpen(!mobileNavOpen)}>
          {locale === 'en' ? 'Admin menu' : 'Menu quản trị'}
        </button>
        <nav id="admin-navigation" className={mobileNavOpen ? 'admin-navigation open' : 'admin-navigation'} aria-label={locale === 'en' ? 'Admin navigation' : 'Điều hướng quản trị'}>
        {['OVERVIEW', 'CURATION', 'LAUNCHPAD', 'GOVERNANCE'].map((group) => (
          <div className="nav-group" key={group}><p>{tr(group)}</p>
            {nav.filter((item) => item.group === group).map((item) => (
              <button key={item.id} className={view === item.id ? 'nav-item active' : 'nav-item'} aria-pressed={view === item.id} onClick={() => { setView(item.id); setMobileNavOpen(false); }}>
                <span className="nav-icon" aria-hidden="true">{item.icon}</span>{tr(item.label)}
                {item.id === 'reviews' && <span className="nav-count">{apiLoading ? '–' : pendingReviews.length}</span>}
              </button>
            ))}
          </div>
        ))}
        </nav>
        <div className="sidebar-foot">GAME9K Admin CMS<br />{tr("MVP · Mixed data sources")}</div>
      </aside>

      <section className="main-area">
        <header className="topbar"><div className="breadcrumb">GAME9K <span>/</span> {tr(labels[view])}</div><div className="top-actions"><LanguageSwitch locale={locale} /><span className="role">{tr("REVIEWER VIEW")}</span><span className="avatar">AD</span></div></header>
        <div id="admin-main-content" className="page-content" tabIndex={-1}>
          <div className="notice" role="status">{apiLoading || apiConnected ? tr(apiMessage) : `${locale === "en" ? "DEMO MODE" : "CHẾ ĐỘ DEMO"} · ${tr(apiMessage)}`}</div>
          {apiConnected && !apiLoading && ['overview', 'reviews', 'publishing'].includes(view) && <div className="notice">{tr("The API returns up to 100 submissions. Counts and filters reflect only the loaded results.")}</div>}
          {mutationPending && <div className="notice" role="status">{locale === 'en' ? 'Saving changes…' : 'Đang lưu thay đổi…'}</div>}
          {['overview', 'safety', 'projects', 'audit', 'settings'].includes(view) && <div className="notice">{tr("Prototype data: safety reports, milestones, audit events and governance controls are simulated, even when submissions use the API.")}</div>}
          {view === 'overview' && <>
            <div className="page-heading"><div><h1>{tr("Good evening, Admin")}</h1><p className="subheading">{tr("Tình trạng kiểm duyệt, an toàn cộng đồng và Launchpad.")}</p></div><button className="button primary" onClick={() => setView('reviews')}>{tr("Open review queue")}</button></div>
            <div className="stats">
              <Stat label="Pending submissions" value={apiLoading ? '–' : String(pendingReviews.length).padStart(2, '0')} note="Needs reviewer action" />
              <Stat label="Safety reports" value="03" note="1 high severity" />
              <Stat label="Milestones to review" value="04" note="2 due this week" />
              <Stat label="Funding execution" value="LOCKED" note="MVP policy enforced" alert />
            </div>
            <div className="columns">
              <div className="panel"><PanelTitle title="Review tasks" extra="Queue snapshot" /><div className="queue">{pendingReviews.map((item) => <QueueRow key={item.id} item={item} demo={!apiConnected} disabled={mutationPending} onClick={() => { setSearch(''); setFilter('all'); selectItem(item); setView('reviews'); }} />)}{!apiLoading && pendingReviews.length === 0 && <p className="empty">{tr("No submissions awaiting review.")}</p>}</div></div>
              <div className="panel"><PanelTitle title="Governance controls" extra="Healthy" /><Control label="Launchpad payment execution" detail="MVP hard lock" value="OFF" /><Control label="Token / investment issuance" detail="No routes or contracts exposed" value="OFF" /><Control label="XP ledger mutation" detail="Append-only DB policy" value="ON" good /><Control label="Reviewer conflict gate" detail="Required before decision" value="ON" good /></div>
            </div>
          </>}

          {view === 'reviews' && <>
            <div className="page-heading"><div><h1>{tr("Game Review Queue")}</h1><p className="subheading">{tr("Đánh giá chất lượng giáo dục, trải nghiệm, quyền IP và an toàn trước khi xuất bản.")}</p></div><StatusPill status="Reviewer workspace" /></div>
            <div className="columns review-columns">
              <div className="panel"><div className="toolbar"><input disabled={mutationPending} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={tr("Search game or studio…")} aria-label={tr("Search submissions")} aria-controls="admin-submission-results" /><select disabled={mutationPending} value={filter} onChange={(e) => setFilter(e.target.value as Status | 'all')} aria-label={tr("Filter status")} aria-controls="admin-submission-results"><option value="all">{tr("All statuses")}</option><option value="In Review">{tr("In Review")}</option><option value="Changes Requested">{tr("Changes Requested")}</option><option value="Approved">{tr("Approved")}</option><option value="Rejected">{tr("Rejected")}</option><option value="Unknown">{tr("Unknown")}</option><option value="Published">{tr("Published")}</option></select></div>
                <p className="footnote" role="status" aria-atomic="true">{!apiLoading && (locale === 'en' ? `${filtered.length} ${filtered.length === 1 ? 'submission' : 'submissions'} shown.` : `Đang hiển thị ${filtered.length} hồ sơ.`)}</p>
                <div id="admin-submission-results" role="region" aria-label={tr("Submission results")} aria-busy={apiLoading} className="queue">{filtered.map((item) => <QueueRow key={item.id} item={item} demo={!apiConnected} disabled={mutationPending} selected={item.id === selected} onClick={() => selectItem(item)} />)}{!apiLoading && filtered.length === 0 && <p className="empty">{tr("No submissions match this filter.")}</p>}</div>
              </div>
              <div className="panel workbench">
                {active ? <><div className="workbench-title"><div><h2>{active.title}</h2><p className="muted">{active.id}</p><p className="muted">{active.studio} · {active.age} · {apiConnected ? active.subject : tr(active.subject)}</p></div><StatusPill status={active.status} /></div>
                  <p className="summary">{apiConnected ? active.summary : tr(active.summary)}</p><div className="objective"><small>{tr("LEARNING OBJECTIVE")}</small><strong>{apiConnected ? active.objective : tr(active.objective)}</strong></div>
                  {!isReviewable(active.status) && <p className="notice">{tr("This submission cannot be reviewed in its current status.")}</p>}
                  <div className="section-heading"><h3>{tr("Education & UX rubric")}</h3><small>{tr("Score 1–5 (required)")}</small></div>
                  <div className="rubric">{rubric.map((criterion, index) => <label key={criterion}>{tr(criterion)}<select required disabled={reviewDisabled} value={scores[index] ?? ""} onChange={(e) => updateScore(index, Number(e.target.value))}><option value="" disabled>{tr("Select score")}</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} / 5</option>)}</select></label>)}</div>
                  <p className="footnote">{tr("Scores are a local draft until a decision is saved; reloading clears unsaved scores.")}</p>
                  <div className="section-heading"><h3>{tr("Safety & compliance checklist")}</h3><small>{tr("All mandatory")}</small></div>
                  <div className="checklist">{checklist.map((text, index) => <label key={text}><input type="checkbox" disabled={reviewDisabled} checked={!!checks[`${active.id}-${index}`]} onChange={(e) => setChecks((old) => ({ ...old, [`${active.id}-${index}`]: e.target.checked }))} />{tr(text)}</label>)}</div>
                  <div className="notice">{tr("Reviewer phải khai báo xung đột lợi ích. Publish là quyền riêng của approver độc lập.")}</div>
                  <label className="conflict"><input type="checkbox" disabled={reviewDisabled} checked={noConflict} onChange={(e) => setNoConflict(e.target.checked)} /> {tr("Tôi xác nhận không có xung đột lợi ích với studio/dự án này.")}</label>
                  <div className="decision-actions"><button className="button success" disabled={reviewDisabled} onClick={() => decide('accept')}>{tr("Accept")}</button><button className="button secondary" disabled={reviewDisabled} onClick={() => decide('changes')}>{tr("Request changes")}</button><button className="button danger" disabled={reviewDisabled} onClick={() => decide('reject')}>{tr("Reject")}</button></div>
                  <p className="footnote">{apiConnected ? (locale === "en" ? "Decisions are submitted to the API." : "Quyết định được gửi tới API.") : tr("Quyết định chỉ thay đổi dữ liệu demo trong trình duyệt; chưa gọi API.")}</p>
                </> : !apiLoading && <p className="empty">{tr(selectedItem ? "The selected submission is outside the current filter. Clear the filter or choose another submission." : "Select a submission.")}</p>}
              </div>
            </div>
          </>}

          {view === 'publishing' && <><PageTitle eyebrow="CURATION / SECOND-LEVEL CONTROL" title="Publish Approval" subtitle="Chỉ approver độc lập mới được đưa phiên bản đã duyệt vào catalog. Reviewer và creator không thể tự publish." /><div className="panel" role="region" tabIndex={0} aria-label={locale === 'en' ? 'Publication approvals table' : 'Bảng phê duyệt xuất bản'}><div className="notice">{tr("MVP demo: production cần kiểm tra user ID, role và scope ở backend; không cho phép self-approval.")}</div><Table headers={['Submission', 'Studio', 'Reviewer', 'Review status', 'Publish action']}>{items.filter((x) => x.status === 'Approved').map((item) => <tr key={item.id}><td><b>{item.title}</b><small>{item.id}</small></td><td>{item.studio}</td><td>{item.reviewer ?? (apiConnected ? (locale === 'en' ? 'Not available' : 'Chưa có thông tin') : 'reviewer.demo')}</td><td><StatusPill status={item.status} /></td><td><button className="button success small-button" disabled={mutationPending} onClick={() => publish(item)}>{tr("Publish version")}</button></td></tr>)}</Table>{!apiLoading && items.every((x) => x.status !== 'Approved') && <p className="empty">{tr("No approved submissions waiting for publication.")}</p>}</div></>}

          {view === 'safety' && <><PageTitle eyebrow="TRUST & SAFETY" title="Reports & Safety" subtitle="Tiếp nhận, phân loại, xử lý và lưu vết các báo cáo." /><div className="panel" role="region" tabIndex={0} aria-label={locale === 'en' ? 'Safety reports table' : 'Bảng báo cáo an toàn'}><Table headers={['Report', 'Target', 'Severity', 'Status', 'Action']}>{[['R-2048', 'Game chat: Team Mission', 'High', 'Open'], ['R-2046', 'Game asset: Brain Quest', 'Normal', 'Assigned'], ['R-2041', 'Creator update', 'Normal', 'Open']].map(([id, target, severity, status]) => <tr key={id}><td>#{id}</td><td>{tr(target)}</td><td><StatusPill status={severity} /></td><td>{tr(status)}</td><td><button className="button secondary small-button" onClick={() => notify('Đã mở hồ sơ báo cáo mẫu.')}>{tr("Review")}</button></td></tr>)}</Table></div></>}

          {view === 'projects' && <><div className="page-heading"><div><h1>{tr("Projects & Milestones")}</h1><p className="subheading">{tr("Xác minh bằng chứng theo version. Public showcase không có nghĩa là đã huy động vốn.")}</p></div><StatusPill status="Financial execution locked" /></div><div className="columns"><div className="panel"><PanelTitle title="Project: Brain Quest" extra="Public showcase" /><p className="muted">BrightPath Games · {locale === "en" ? "Current version" : "Phiên bản hiện tại"}: 0.5 Alpha</p><div className="milestone"><div className="milestone-top"><b>{locale === "en" ? "Milestone 02 · Learning loop alpha" : "Cột mốc 02 · Vòng lặp học tập alpha"}</b><StatusPill status={milestone} /></div><p>{locale === "en" ? "Acceptance: 3 learning objectives, progress save/load, educator test evidence." : "Tiêu chí: 3 mục tiêu học tập, lưu và tải tiến độ, bằng chứng thử nghiệm của nhà giáo dục."}</p><div className="progress"><span /></div><small>{locale === "en" ? "Evidence" : "Bằng chứng"}: alpha-build-0.5.zip · educator-test-summary.pdf</small><div className="decision-actions"><button className="button success" onClick={() => { setMilestone('Accepted'); record('milestone.accepted', 'milestone:M-02'); notify('Milestone accepted in demo. No disbursement.'); }}>{tr("Accept evidence")}</button><button className="button secondary" onClick={() => { setMilestone('Changes Requested'); record('milestone.changes_requested', 'milestone:M-02'); notify('Changes requested in demo.'); }}>{tr("Request changes")}</button></div></div><div className="notice">{tr("Milestone verification does not trigger payment or automatic disbursement.")}</div></div><div className="panel"><PanelTitle title="Version timeline" extra="Version-linked" />{[['v0.1 Prototype', 'Verified'], ['v0.5 Alpha', milestone], ['v0.9 Beta', 'Planned'], ['v1.0 Launch', 'Planned']].map(([version, state]) => <div className="timeline" key={version}><b>{version}</b><StatusPill status={state} /><small>{tr("Evidence and acceptance criteria linked to this version.")}</small></div>)}</div></div></>}

          {view === 'audit' && <><PageTitle eyebrow="GOVERNANCE" title="Audit Log" subtitle="Nhật ký mô phỏng append-only. Bản MVP này lưu state tại client; production phải ghi audit ở backend." /><div className="panel" role="region" tabIndex={0} aria-label={locale === 'en' ? 'Audit log table' : 'Bảng nhật ký kiểm toán'}><Table headers={['Time', 'Actor', 'Action', 'Object', 'Result']}>{audit.map((entry, i) => <tr key={i}><td>{entry.time}</td><td>{entry.actor}</td><td>{entry.action}</td><td>{entry.target}</td><td><StatusPill status={entry.result} /></td></tr>)}</Table></div></>}

          {view === 'settings' && <><PageTitle eyebrow="PLATFORM CONTROLS" title="Settings & Feature Flags" subtitle="Các cờ nhạy cảm chỉ đọc trong prototype; không có thao tác bật funding." /><div className="panel"><Control label="launchpad.funding_execution" detail="Locked by deployment and database policy for MVP" value="DISABLED" /><Control label="launchpad.interest_registration" detail="Non-binding interest only" value="ENABLED" good /><Control label="loyalty.server_authoritative_xp" detail="Client cannot assign XP" value="ENABLED" good /><Control label="curation.two_person_publish" detail="Review and publish use separate permissions" value="ENABLED" good /></div></>}
        </div>
      </section>
      {toast && <div className="toast" role="status">{toast}</div>}
      <style jsx global>{`
        :root{--navy:var(--color-ink);--blue:var(--color-accent);--green:var(--color-success-ink);--purple:var(--color-accent-ink);--ink:var(--color-ink);--muted:var(--color-muted);--line:var(--color-rule);--bg:var(--color-paper)}
        *{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--font-body)}button,input,select{font:inherit}button{cursor:pointer}
        .admin-shell{min-height:100vh;display:grid;grid-template-columns:248px minmax(0,1fr)}.sidebar{background:var(--navy);color:var(--color-paper-hi);padding:22px 15px;display:flex;flex-direction:column;gap:20px;min-height:100vh}.brand{display:flex;align-items:center;gap:10px;padding:3px 8px;color:var(--color-paper-hi);text-decoration:none;font-weight:850;letter-spacing:.5px;font-size:20px}.brand small{display:block;font-size:9px;color:var(--color-paper-3);letter-spacing:1.8px;margin-top:4px}.brand-mark{display:grid;place-items:center;background:var(--color-accent);width:35px;height:35px;border-radius:10px;font-size:13px}.env{margin:0 6px;background:var(--color-paper-2);border:1px solid var(--color-rule-strong);border-radius:10px;padding:11px;font-size:10px;color:var(--color-muted);letter-spacing:.5px}.env i{display:inline-block;width:6px;height:6px;background:var(--color-success-ink);border-radius:50%;margin-right:6px}.env strong{display:block;color:var(--color-paper-hi);margin-top:6px;font-size:11px}.nav-group p{font-size:9px;letter-spacing:1.5px;color:var(--color-muted);padding:0 10px;margin:12px 0 6px}.nav-item{display:flex;align-items:center;gap:10px;width:100%;background:transparent;border:0;color:var(--color-ink-2);text-align:left;margin:2px 0;padding:11px 10px;border-radius:8px;font-size:12px}.nav-item:hover,.nav-item.active{background:var(--color-paper-3);color:var(--color-paper-hi)}.nav-icon{font-size:16px;width:18px;text-align:center}.nav-count{margin-left:auto;font-size:10px;background:var(--color-paper-3);padding:3px 7px;border-radius:20px}.sidebar-foot{margin-top:auto;padding:12px 10px;color:var(--color-muted);font-size:10px;line-height:1.7;border-top:1px solid var(--color-rule)}.main-area{min-width:0}.topbar{height:68px;background:var(--color-paper-hi);border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;padding:0 30px;position:sticky;top:0;z-index:5}.breadcrumb{font-size:12px;color:var(--muted)}.breadcrumb span{padding:0 8px;color:var(--color-muted)}.top-actions{display:flex;gap:12px;align-items:center}.role{font-size:10px;padding:7px 10px;background:var(--color-paper-2);border-radius:20px;color:var(--color-ink);font-weight:750;letter-spacing:.5px}.avatar{height:32px;width:32px;border-radius:50%;background:var(--color-paper-3);display:grid;place-items:center;font-size:11px;font-weight:800;color:var(--color-ink)}.page-content{padding:28px 30px;max-width:1500px;margin:auto}.page-heading{display:flex;justify-content:space-between;align-items:flex-start;gap:18px;margin-bottom:22px}.eyebrow{font-size:9px;letter-spacing:1.6px;color:var(--blue);font-weight:800;margin:0 0 7px}.page-heading h1{font-size:25px;margin:0 0 7px;letter-spacing:-.5px}.subheading{color:var(--muted);font-size:12px;line-height:1.6;margin:0}.button{border:0;border-radius:8px;padding:10px 13px;font-weight:700;font-size:11px;white-space:nowrap}.button.primary{background:var(--blue);color:var(--color-paper-hi)}.button.success{background:var(--green);color:var(--color-paper-hi)}.button.secondary{background:var(--color-paper-2);color:var(--color-ink)}.button.danger{background:var(--color-danger-bg);color:var(--color-danger-ink)}.small-button{padding:7px 10px}.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:18px}.stat,.panel{background:var(--color-paper-hi);border:1px solid var(--line);border-radius:13px}.stat{padding:16px}.stat small{font-size:10px;color:var(--muted)}.stat strong{display:block;font-size:25px;margin:9px 0 3px}.stat strong.alert{font-size:18px;color:var(--color-danger-ink)}.stat span{font-size:10px;color:var(--green)}.columns{display:grid;grid-template-columns:1.35fr 1fr;gap:16px}.panel{padding:17px;min-width:0}.panel-title{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px}.panel-title h2{font-size:14px;margin:0}.panel-title span{font-size:9px;color:var(--muted)}.control{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--color-rule)}.control:last-child{border-bottom:0}.control b{display:block;font-size:11px}.control small{display:block;font-size:10px;color:var(--muted);margin-top:4px}.pill{display:inline-flex;align-items:center;border-radius:20px;padding:5px 8px;font-size:9px;font-weight:750;white-space:nowrap;background:var(--color-paper-2);color:var(--color-muted)}.pill.blue{background:var(--color-paper-2);color:var(--color-ink)}.pill.green{background:var(--color-success-bg);color:var(--color-success-ink)}.pill.amber{background:var(--color-paper-2);color:var(--color-accent-ink)}.pill.red{background:var(--color-danger-bg);color:var(--color-danger-ink)}.pill.gray{background:var(--color-paper-2);color:var(--color-muted)}.queue{display:flex;flex-direction:column;gap:8px}.queue-row{display:grid;grid-template-columns:42px minmax(0,1fr) auto;gap:10px;align-items:center;border:1px solid var(--line);border-radius:9px;padding:10px;cursor:pointer;background:var(--color-paper-hi);text-align:left;width:100%;color:inherit}.queue-row:hover,.queue-row.selected{border-color:var(--color-rule-strong);background:var(--color-paper-2)}.thumb{height:40px;width:42px;border-radius:8px;background:var(--color-paper-3);display:grid;place-items:center;color:var(--color-paper-hi);font-size:13px;font-weight:800}.queue-name{font-size:11px;font-weight:750}.queue-meta{font-size:9px;color:var(--muted);margin-top:4px;line-height:1.5}.toolbar{display:flex;gap:8px;margin-bottom:12px}.toolbar input,.toolbar select{min-width:0;width:50%;border:1px solid var(--line);border-radius:8px;padding:10px;background:var(--color-paper-hi);color:var(--ink);font-size:11px}.review-columns{grid-template-columns:minmax(270px,.85fr) minmax(400px,1.5fr);align-items:start}.workbench-title{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}.workbench-title h2{font-size:19px;margin:4px 0}.muted{font-size:10px;color:var(--muted);margin:0}.summary{font-size:11px;line-height:1.6;color:var(--color-ink-2);margin:14px 0}.objective{border:1px solid var(--line);border-radius:8px;padding:11px;margin:12px 0 16px}.objective small{display:block;color:var(--muted);font-size:9px;margin-bottom:6px}.objective strong{font-size:11px;line-height:1.5}.section-heading{display:flex;justify-content:space-between;align-items:center;margin:16px 0 10px}.section-heading h3{font-size:12px;margin:0}.section-heading small{font-size:9px;color:var(--muted)}.rubric{display:grid;gap:8px}.rubric label{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:10px}.rubric select{border:1px solid var(--line);border-radius:7px;padding:7px;background:var(--color-paper-hi);font-size:10px}.checklist{display:grid;gap:9px}.checklist label,.conflict{display:flex;gap:8px;align-items:flex-start;font-size:10px;line-height:1.4}.checklist input,.conflict input{accent-color:var(--green);margin:1px 0 0}.notice{padding:10px 12px;border-radius:8px;background:var(--color-paper-2);color:var(--color-accent-ink);border:1px solid var(--color-rule);font-size:10px;line-height:1.5;margin:13px 0}.decision-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:13px}.footnote{font-size:9px;color:var(--muted);line-height:1.5;margin:10px 0 0}.empty{padding:25px;text-align:center;color:var(--muted);font-size:11px}.panel table{width:100%;border-collapse:collapse;font-size:11px}.panel th{text-align:left;color:var(--muted);font-size:9px;background:var(--color-paper-2)}.panel th,.panel td{padding:11px 9px;border-bottom:1px solid var(--line);vertical-align:middle}.panel td small{display:block;color:var(--muted);margin-top:4px;font-size:9px}.panel td b{font-size:11px}.panel .notice{margin-top:0}.milestone{border:1px solid var(--line);border-radius:10px;padding:14px;margin-top:15px}.milestone-top{display:flex;align-items:center;justify-content:space-between;gap:10px}.milestone-top b{font-size:12px}.milestone p{font-size:10px;color:var(--muted);line-height:1.6}.progress{height:7px;background:var(--color-paper-2);border-radius:10px;overflow:hidden;margin:12px 0}.progress span{display:block;height:100%;background:var(--green);width:58%}.milestone>small{font-size:9px;color:var(--muted)}.timeline{padding:13px 0;border-bottom:1px solid var(--line);display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center}.timeline:last-child{border:0}.timeline b{font-size:11px}.timeline small{grid-column:1/-1;color:var(--muted);font-size:10px}.toast{position:fixed;right:22px;bottom:22px;background:var(--color-ink);color:var(--color-paper-hi);padding:13px 17px;border-radius:10px;box-shadow:var(--shadow-sheet);z-index:20;font-size:12px;max-width:360px}.subheading{max-width:760px}.review-columns .panel{overflow:hidden}@media(max-width:1120px){.admin-shell{grid-template-columns:215px minmax(0,1fr)}.page-content{padding:24px 18px}.columns{grid-template-columns:1fr}.review-columns{grid-template-columns:1fr}.stats{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:760px){.admin-shell{display:block}.sidebar{min-height:0;padding:12px;position:sticky;top:0;z-index:10}.brand{padding:0}.env,.nav-group,.sidebar-foot{display:none}.sidebar:after{content:'Use desktop navigation to access all sections';font-size:10px;color:var(--color-paper-3)}.topbar{height:56px;padding:0 15px}.page-content{padding:20px 13px}.page-heading{display:block}.page-heading>.button{margin-top:14px}.stats{gap:9px}.stat{padding:12px}.stat strong{font-size:21px}.stat strong.alert{font-size:15px}.toolbar{flex-direction:column}.toolbar input,.toolbar select{width:100%}.queue-row{grid-template-columns:38px minmax(0,1fr)}.queue-row>.pill{grid-column:2;justify-self:start}.panel{padding:13px}.panel table{min-width:620px}.panel:has(table){overflow-x:auto}.role{display:none}}

        .admin-shell{background:var(--color-paper);color:var(--color-ink)}
        .admin-skip-link{position:fixed;z-index:100;top:12px;left:12px;padding:12px 16px;color:var(--color-accent-ink);background:var(--color-accent);border:1px solid var(--color-ink);border-radius:var(--radius-pill);font-weight:700;transform:translateY(-200%)}
        .admin-skip-link:focus{transform:translateY(0)}
        #admin-main-content{scroll-margin-top:120px}
        .sidebar{background:var(--color-ink);color:var(--color-paper-hi);border-right:1px solid var(--color-rule)}
        .brand{font-family:var(--font-display);font-weight:400;letter-spacing:-.03em}
        .brand-mark{border-radius:3px;background:var(--color-accent);color:var(--color-accent-ink)}
        .env,.nav-item,.nav-count,.role,.avatar{border-radius:3px}
        .env strong{color:var(--color-ink)}
        .nav-item.active,.nav-item:hover{background:var(--color-paper-3);color:var(--color-ink)}
        .topbar{background:var(--color-paper-hi);border-color:var(--color-rule)}
        .page-heading h1{font-family:var(--font-display);font-size:34px;font-weight:400;letter-spacing:-.035em}
        .stat,.panel{background:var(--color-paper-hi);border:1px solid var(--color-rule);border-radius:3px;box-shadow:none}
        /* Field-guide sheets match the public portal without changing simulated data. */
        .admin-shell .stat,.admin-shell .panel{border-top:2px solid var(--color-ink);border-radius:var(--radius-card);box-shadow:var(--shadow-card)}
        .panel-title h2,.milestone-top b,.timeline b{font-family:var(--font-display);font-size:19px;font-weight:400}
        .button{border-radius:3px;border:1px solid var(--color-ink)}
        .button:disabled,.queue-row:disabled{opacity:.6;cursor:not-allowed}
        .button.primary{background:var(--color-accent);color:var(--color-accent-ink)}
        .button.success{background:var(--color-success-ink);color:var(--color-paper-hi)}
        .button.secondary{background:var(--color-paper-2);color:var(--color-ink)}
        .button.danger{background:var(--color-danger-bg);color:var(--color-danger-ink)}
        .queue-row,.objective,.milestone,.notice{border-radius:3px}
        .queue-row{background:var(--color-paper-hi);border-color:var(--color-rule)}
        .queue-name,.queue-meta{display:block}
        .queue-meta{font-size:12px}
        .stat small,.stat span,.control small,.panel-title span{font-size:12px}
        .queue-row:hover,.queue-row.selected{border-color:var(--color-accent);background:var(--color-paper-2)}
        .thumb{background:var(--color-paper-3);color:var(--color-ink);border-radius:3px}
        .toolbar input,.toolbar select,.rubric select{background:var(--color-paper-hi);color:var(--color-ink);border-color:var(--color-muted);border-radius:3px}
        .notice{background:var(--color-paper-2);color:var(--color-ink-2);border-color:var(--color-rule)}
        .toast{background:var(--color-ink);color:var(--color-paper-hi);border-radius:3px;box-shadow:var(--shadow-sheet)}
        .pill{border-radius:3px;background:var(--color-paper-2);color:var(--color-muted)}
        .pill.green{background:var(--color-success-bg);color:var(--color-success-ink)}
        .pill.red{background:var(--color-danger-bg);color:var(--color-danger-ink)}
        .pill.blue,.pill.amber{background:var(--color-paper-2);color:var(--color-ink)}
        .nav-item:focus-visible,.button:focus-visible,.queue-row:focus-visible,.panel[tabindex]:focus-visible{outline:2px solid var(--color-focus);outline-offset:3px}
        @media(prefers-reduced-motion:reduce){*,*::before,*::after{transition-duration:.01ms!important;animation-duration:.01ms!important}}

        .admin-menu-toggle { display: none; }
        @media (max-width: 760px) {
          .sidebar { position: static; gap: 10px; }
          .sidebar:after { content: none; }
          .admin-menu-toggle { display: inline-flex; align-items: center; min-height: 44px; width: max-content; padding: 0 12px; border: 1px solid var(--color-paper-3); border-radius: var(--radius-pill); background: transparent; color: var(--color-paper-hi); font: inherit; font-size: 14px; cursor: pointer; }
          .admin-navigation { display: none; }
          .admin-navigation.open { display: block; }
          .admin-navigation.open .nav-group { display: block; }
          .admin-navigation .nav-item { min-height: 44px; font-size: 14px; }
          .admin-navigation .nav-group p { margin: 10px 0 2px; }
          .topbar { position: static; min-height: 56px; height: auto; gap: 8px; flex-wrap: wrap; }
        }
        /* Navigation contrast: inactive links must remain readable on the dark sidebar. */
        .sidebar .nav-item{color:var(--color-paper-hi)}
        .sidebar .nav-group>p,.sidebar .sidebar-foot{color:var(--color-paper-3)}
        .sidebar .nav-count{color:var(--color-ink)}
        .sidebar .nav-item.active,.sidebar .nav-item:hover{background:var(--color-paper-3);color:var(--color-ink)}
      `}</style>
    </main>
  );
}

function Stat({ label, value, note, alert = false }: { label: string; value: string; note: string; alert?: boolean }) {
  const tr = useAdminText();
  return <div className="stat"><small>{tr(label)}</small><strong className={alert ? 'alert' : ''}>{tr(value)}</strong><span>{tr(note)}</span></div>;
}
function PanelTitle({ title, extra }: { title: string; extra: string }) {
  const tr = useAdminText();
  return <div className="panel-title"><h2>{tr(title)}</h2><span>{tr(extra)}</span></div>;
}
function QueueRow({ item, demo, selected, disabled, onClick }: { item: Submission; demo: boolean; selected?: boolean; disabled: boolean; onClick: () => void }) {
  const tr = useAdminText();
  return <button type="button" className={selected ? 'queue-row selected' : 'queue-row'} aria-current={selected ? 'true' : undefined} disabled={disabled} onClick={onClick}><span className="thumb" aria-hidden="true">{item.title.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span><span><span className="queue-name">{item.title}</span><span className="queue-meta">{item.studio} · {demo ? tr(item.subject) : item.subject}<br />{item.id}</span></span><StatusPill status={item.status} /></button>;
}
function Control({ label, detail, value, good = false }: { label: string; detail: string; value: string; good?: boolean }) {
  const tr = useAdminText();
  return <div className="control"><div><b>{tr(label)}</b><small>{tr(detail)}</small></div><StatusPill status={good ? 'Enabled' : value} /></div>;
}
function PageTitle({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  const tr = useAdminText();
  return <div className="page-heading"><div><h1>{tr(title)}</h1><p className="subheading">{tr(subtitle)}</p></div></div>;
}
function Table({ headers, children }: { headers: string[]; children: React.ReactNode }) {
  const tr = useAdminText();
  return <table><thead><tr>{headers.map((header) => <th key={header}>{tr(header)}</th>)}</tr></thead><tbody>{children}</tbody></table>;
}
