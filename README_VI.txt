MOKOO OFFLINE ANDROID - PHIEN BAN 1.0
====================================

CHUC NANG
- Ban hang tren mot dien thoai Android.
- Thuc don 14 mon theo danh sach da cung cap.
- Tang/giam so luong, tinh tong tien, ghi ten khach/so ban va ghi chu.
- Luu don truc tiep tren dien thoai, khong can Internet/Firebase/tai khoan.
- Theo doi don: Moi -> Dang che bien -> Hoan tat -> Da thanh toan; co the huy don.
- Man hinh nha bep tren cung mot dien thoai.
- Bao cao doanh thu cac don da thanh toan, thong ke mon ban.
- Xuat CSV; sao luu va khoi phuc JSON.
- Khong co QR, khong in Bluetooth, khong dong bo thiet bi.

TAO APK BANG DIEN THOAI ANDROID (KHONG CAN MAY TINH)
1. Tai va giai nen MOKOO_Offline_Android.zip tren dien thoai.
2. Dang nhap GitHub. Neu chua du tuoi theo dieu khoan GitHub, nho phu huynh/nguoi giam ho hoac chu quan duoc uy quyen tao va quan ly tai khoan.
3. Tao repository moi tren GitHub, dat ten mokoo-offline-android.
4. Tai len TOAN BO NOI DUNG ben trong thu muc MOKOO_Offline_Android, bao gom ca thu muc an .github/workflows/build-apk.yml. Khong tai len mot thu muc long ben ngoai.
5. Mo repository tren GitHub -> tab Actions -> chon workflow Build MOKOO Offline APK -> Run workflow.
6. Cho den khi workflow hien mau xanh (Success). Mo trang run vua chay, keo xuong muc Artifacts.
7. Tai artifact MOKOO-Offline-APK.zip, giai nen va lay file app-debug.apk.
8. Mo APK tren dien thoai Android de cai dat. Neu Android hoi quyen cai ung dung tu nguon nay, chi cho phep neu ban vua tu tao va tin cay goi APK cua minh.

LUU Y QUAN TRONG
- Goi nay la ma nguon va quy trinh tao APK, chua phai APK da bien dich san.
- Can Internet mot lan de GitHub Actions tao APK va tai APK ve. Sau khi cai, chuc nang ban hang co the dung offline.
- Du lieu nam trong bo nho ung dung tren dien thoai. Khong dong bo sang may khac. Neu xoa du lieu ung dung/go cai dat, don hang co the mat; hay vao Cai dat -> Sao luu du lieu thuong xuyen.
- Khong co tinh nang may in, QR, thanh toan truc tuyen.
- Ban debug APK phu hop cai thu/nghiem tren may cua ban; chua phai ban phat hanh Play Store.

NEU GITHUB ACTIONS BAO LOI
- Kiem tra da tai len file .github/workflows/build-apk.yml chua.
- Kiem tra repository co nhanh main va tat ca file package.json, capacitor.config.json, public/index.html, public/app.js.
- Mo log cua job loi de xem buoc nao that bai.
