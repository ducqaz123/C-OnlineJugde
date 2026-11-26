// Mock data for learning paths theory content

export interface LearningPathTheory {
  introduction: string;
  concepts: {
    title: string;
    content: string;
    example?: string;
  }[];
  summary: string;
}

export interface LearningPathData {
  id: string;
  title: string;
  description: string;
  level: number;
  topics: string[];
  problemCount: number;
  completed: boolean;
  locked: boolean;
  category: string;
  theory: LearningPathTheory;
}

export const learningPathsData: LearningPathData[] = [
  {
    id: '1',
    title: 'Cơ bản C++',
    description: 'Làm quen với cú pháp, biến, kiểu dữ liệu cơ bản',
    level: 1,
    topics: ['Biến và kiểu dữ liệu', 'Vòng lặp', 'Mảng', 'Hàm'],
    problemCount: 3, // Updated to match actual number of Basic problems
    completed: false,
    locked: false,
    category: 'Basic',
    theory: {
      introduction: `Chào mừng bạn đến với lộ trình học C++ cơ bản!

C++ là một ngôn ngữ lập trình mạnh mẽ, được sử dụng rộng rãi trong nhiều lĩnh vực từ phát triển game, hệ thống nhúng đến các ứng dụng hiệu năng cao. Trong lộ trình này, bạn sẽ học về những khái niệm cơ bản nhất của C++ để có thể bắt đầu viết các chương trình đơn giản.`,
      concepts: [
        {
          title: 'Biến và Kiểu Dữ Liệu',
          content: `Biến là nơi lưu trữ dữ liệu trong chương trình. Mỗi biến có một kiểu dữ liệu xác định loại dữ liệu mà nó có thể lưu trữ.

Các kiểu dữ liệu cơ bản trong C++:
• int: Số nguyên (ví dụ: 1, 2, -5, 100)
• float/double: Số thực (ví dụ: 3.14, -0.5, 2.718)
• char: Ký tự đơn (ví dụ: 'a', 'Z', '1')
• bool: Giá trị đúng/sai (true/false)
• string: Chuỗi ký tự (ví dụ: "Hello World")`,
          example: `#include <iostream>
#include <string>
using namespace std;

int main() {
    // Khai báo biến
    int age = 20;
    double height = 1.75;
    char grade = 'A';
    bool isPassed = true;
    string name = "Nguyen Van A";
    
    // In ra màn hình
    cout << "Ten: " << name << endl;
    cout << "Tuoi: " << age << endl;
    cout << "Chieu cao: " << height << "m" << endl;
    
    return 0;
}`,
        },
        {
          title: 'Nhập và Xuất Dữ Liệu',
          content: `Để tương tác với người dùng, chúng ta cần nhập dữ liệu từ bàn phím và xuất kết quả ra màn hình.

• cin: Dùng để nhập dữ liệu từ bàn phím
• cout: Dùng để xuất dữ liệu ra màn hình
• endl: Xuống dòng mới`,
          example: `#include <iostream>
using namespace std;

int main() {
    int a, b;
    
    // Nhập dữ liệu
    cout << "Nhap so thu nhat: ";
    cin >> a;
    cout << "Nhap so thu hai: ";
    cin >> b;
    
    // Tính toán và xuất kết quả
    int sum = a + b;
    cout << "Tong: " << sum << endl;
    
    return 0;
}`,
        },
        {
          title: 'Các Phép Toán Cơ Bản',
          content: `C++ hỗ trợ nhiều phép toán số học:

• +  : Cộng
• -  : Trừ
• *  : Nhân
• /  : Chia
• %  : Chia lấy phần dư (chỉ với số nguyên)

Các phép toán so sánh:
• ==  : Bằng
• !=  : Khác
• >   : Lớn hơn
• <   : Nhỏ hơn
• >=  : Lớn hơn hoặc bằng
• <=  : Nhỏ hơn hoặc bằng`,
          example: `#include <iostream>
using namespace std;

int main() {
    int a = 10, b = 3;
    
    cout << "a + b = " << (a + b) << endl;  // 13
    cout << "a - b = " << (a - b) << endl;  // 7
    cout << "a * b = " << (a * b) << endl;  // 30
    cout << "a / b = " << (a / b) << endl;  // 3
    cout << "a % b = " << (a % b) << endl;  // 1
    
    cout << "a > b: " << (a > b) << endl;   // 1 (true)
    
    return 0;
}`,
        },
        {
          title: 'Cấu Trúc Chương Trình C++',
          content: `Một chương trình C++ cơ bản có cấu trúc:

1. Thư viện (#include): Khai báo các thư viện cần dùng
2. using namespace std: Để không phải viết std:: trước cout, cin,...
3. Hàm main(): Điểm bắt đầu của chương trình
4. return 0: Kết thúc chương trình thành công`,
          example: `#include <iostream>  // Thư viện nhập xuất
using namespace std;

int main() {
    // Code của bạn ở đây
    cout << "Hello, C++!" << endl;
    
    return 0;  // Kết thúc chương trình
}`,
        },
      ],
      summary: `Bạn đã học xong các kiến thức cơ bản về C++:
• Cách khai báo biến và các kiểu dữ liệu
• Nhập xuất dữ liệu với cin và cout
• Các phép toán số học và so sánh
• Cấu trúc cơ bản của một chương trình C++

Hãy thực hành với các bài tập để củng cố kiến thức!`,
    },
  },
  {
    id: '2',
    title: 'Vòng lặp và điều kiện',
    description: 'Làm chủ các cấu trúc điều khiển trong C++',
    level: 2,
    topics: ['For', 'While', 'Do-while', 'If-else', 'Switch'],
    problemCount: 18,
    completed: false,
    locked: false,
    category: 'Vòng lặp',
    theory: {
      introduction: `Cấu trúc điều khiển là nền tảng quan trọng trong lập trình, cho phép chương trình đưa ra quyết định và lặp lại các thao tác.

Trong lộ trình này, bạn sẽ học về:
• Câu lệnh điều kiện (if-else, switch)
• Các vòng lặp (for, while, do-while)
• Cách tối ưu hóa và sử dụng chúng hiệu quả`,
      concepts: [
        {
          title: 'Câu Lệnh If-Else',
          content: `Câu lệnh if-else cho phép chương trình thực hiện các hành động khác nhau dựa trên điều kiện.

Cú pháp:
if (điều_kiện) {
    // Code khi điều kiện đúng
} else {
    // Code khi điều kiện sai
}

Bạn có thể sử dụng nhiều điều kiện với if-else if-else.`,
          example: `#include <iostream>
using namespace std;

int main() {
    int diem;
    cout << "Nhap diem: ";
    cin >> diem;
    
    if (diem >= 90) {
        cout << "Xuat sac!" << endl;
    } else if (diem >= 80) {
        cout << "Gioi!" << endl;
    } else if (diem >= 70) {
        cout << "Kha!" << endl;
    } else if (diem >= 50) {
        cout << "Trung binh!" << endl;
    } else {
        cout << "Yeu!" << endl;
    }
    
    return 0;
}`,
        },
        {
          title: 'Vòng Lặp For',
          content: `Vòng lặp for được sử dụng khi bạn biết trước số lần lặp.

Cú pháp:
for (khởi_tạo; điều_kiện; bước_nhảy) {
    // Code cần lặp
}

Vòng lặp for thường được dùng để duyệt qua các phần tử trong mảng hoặc thực hiện một hành động n lần.`,
          example: `#include <iostream>
using namespace std;

int main() {
    // In ra số từ 1 đến 10
    for (int i = 1; i <= 10; i++) {
        cout << i << " ";
    }
    cout << endl;
    
    // Tính tổng từ 1 đến n
    int n = 100;
    int sum = 0;
    for (int i = 1; i <= n; i++) {
        sum += i;
    }
    cout << "Tong tu 1 den " << n << ": " << sum << endl;
    
    return 0;
}`,
        },
        {
          title: 'Vòng Lặp While',
          content: `Vòng lặp while thực hiện lặp khi điều kiện còn đúng. Số lần lặp có thể không xác định trước.

Cú pháp:
while (điều_kiện) {
    // Code cần lặp
}

Lưu ý: Cần đảm bảo điều kiện sẽ trở thành false để tránh vòng lặp vô hạn.`,
          example: `#include <iostream>
using namespace std;

int main() {
    // Đếm số chữ số của một số
    int n = 12345;
    int count = 0;
    
    while (n > 0) {
        count++;
        n = n / 10;
    }
    
    cout << "So chu so: " << count << endl;
    
    // Nhập số đến khi nhập số dương
    int num;
    cout << "Nhap so duong: ";
    cin >> num;
    while (num <= 0) {
        cout << "So khong hop le! Nhap lai: ";
        cin >> num;
    }
    cout << "Ban da nhap: " << num << endl;
    
    return 0;
}`,
        },
        {
          title: 'Vòng Lặp Do-While',
          content: `Vòng lặp do-while tương tự while nhưng luôn thực hiện ít nhất 1 lần trước khi kiểm tra điều kiện.

Cú pháp:
do {
    // Code cần lặp
} while (điều_kiện);

Điểm khác biệt: Kiểm tra điều kiện sau khi thực hiện code.`,
          example: `#include <iostream>
using namespace std;

int main() {
    int choice;
    
    do {
        cout << "\\n=== MENU ===" << endl;
        cout << "1. Tong hai so" << endl;
        cout << "2. Hieu hai so" << endl;
        cout << "3. Thoat" << endl;
        cout << "Chon: ";
        cin >> choice;
        
        if (choice == 1 || choice == 2) {
            int a, b;
            cout << "Nhap a, b: ";
            cin >> a >> b;
            if (choice == 1)
                cout << "Tong: " << (a + b) << endl;
            else
                cout << "Hieu: " << (a - b) << endl;
        }
    } while (choice != 3);
    
    cout << "Tam biet!" << endl;
    return 0;
}`,
        },
        {
          title: 'Câu Lệnh Switch-Case',
          content: `Switch-case được sử dụng khi cần kiểm tra nhiều giá trị cụ thể của một biến.

Cú pháp:
switch (biến) {
    case giá_trị_1:
        // Code
        break;
    case giá_trị_2:
        // Code
        break;
    default:
        // Code mặc định
}

Lưu ý: Cần có break để thoát khỏi switch, nếu không sẽ chạy tiếp các case sau.`,
          example: `#include <iostream>
using namespace std;

int main() {
    char phepToan;
    double a, b;
    
    cout << "Nhap phep toan (+, -, *, /): ";
    cin >> phepToan;
    cout << "Nhap hai so: ";
    cin >> a >> b;
    
    switch (phepToan) {
        case '+':
            cout << "Ket qua: " << (a + b) << endl;
            break;
        case '-':
            cout << "Ket qua: " << (a - b) << endl;
            break;
        case '*':
            cout << "Ket qua: " << (a * b) << endl;
            break;
        case '/':
            if (b != 0)
                cout << "Ket qua: " << (a / b) << endl;
            else
                cout << "Khong the chia cho 0!" << endl;
            break;
        default:
            cout << "Phep toan khong hop le!" << endl;
    }
    
    return 0;
}`,
        },
        {
          title: 'Break và Continue',
          content: `Break và Continue là hai từ khóa điều khiển luồng trong vòng lặp:

• break: Thoát khỏi vòng lặp ngay lập tức
• continue: Bỏ qua phần code còn lại và chuyển sang vòng lặp tiếp theo

Sử dụng hợp lý giúp code rõ ràng và hiệu quả hơn.`,
          example: `#include <iostream>
using namespace std;

int main() {
    // Sử dụng break
    cout << "Vi du break:" << endl;
    for (int i = 1; i <= 10; i++) {
        if (i == 6) break;  // Dừng khi i = 6
        cout << i << " ";
    }
    cout << endl;
    
    // Sử dụng continue
    cout << "Vi du continue:" << endl;
    for (int i = 1; i <= 10; i++) {
        if (i % 2 == 0) continue;  // Bỏ qua số chẵn
        cout << i << " ";
    }
    cout << endl;
    
    return 0;
}`,
        },
      ],
      summary: `Bạn đã nắm được các kiến thức về cấu trúc điều khiển:
• Câu lệnh if-else để ra quyết định
• Vòng lặp for cho số lần lặp xác định
• Vòng lặp while và do-while cho điều kiện động
• Switch-case cho nhiều lựa chọn
• Break và Continue để điều khiển vòng lặp

Thực hành nhiều để thành thạo các cấu trúc này!`,
    },
  },
  {
    id: '3',
    title: 'Mảng và Chuỗi',
    description: 'Xử lý dữ liệu dạng mảng và chuỗi ký tự',
    level: 3,
    topics: ['Mảng 1 chiều', 'Mảng 2 chiều', 'String', 'Xử lý chuỗi'],
    problemCount: 20,
    completed: false,
    locked: false,
    category: 'Mảng',
    theory: {
      introduction: `Mảng và chuỗi là các cấu trúc dữ liệu quan trọng giúp lưu trữ và xử lý nhiều giá trị cùng một lúc.

Mảng cho phép bạn lưu trữ nhiều giá trị cùng kiểu dữ liệu, còn chuỗi (string) là dạng đặc biệt để xử lý văn bản.`,
      concepts: [
        {
          title: 'Mảng 1 Chiều',
          content: `Mảng 1 chiều là tập hợp các phần tử cùng kiểu dữ liệu được lưu trữ liên tiếp trong bộ nhớ.

Khai báo:
kiểu_dữ_liệu tên_mảng[kích_thước];

Truy cập phần tử: tên_mảng[chỉ_số]
Lưu ý: Chỉ số bắt đầu từ 0`,
          example: `#include <iostream>
using namespace std;

int main() {
    // Khai báo và khởi tạo
    int arr[5] = {10, 20, 30, 40, 50};
    
    // Truy cập phần tử
    cout << "Phan tu dau tien: " << arr[0] << endl;
    
    // Duyệt mảng
    cout << "Cac phan tu: ";
    for (int i = 0; i < 5; i++) {
        cout << arr[i] << " ";
    }
    cout << endl;
    
    // Nhập mảng
    int n;
    cout << "Nhap so phan tu: ";
    cin >> n;
    int nums[100];
    for (int i = 0; i < n; i++) {
        cin >> nums[i];
    }
    
    return 0;
}`,
        },
        {
          title: 'Mảng 2 Chiều',
          content: `Mảng 2 chiều là mảng của mảng, thường được dùng để biểu diễn ma trận hoặc lưới.

Khai báo:
kiểu_dữ_liệu tên_mảng[số_hàng][số_cột];

Truy cập: tên_mảng[chỉ_số_hàng][chỉ_số_cột]`,
          example: `#include <iostream>
using namespace std;

int main() {
    // Khai báo ma trận 3x3
    int matrix[3][3] = {
        {1, 2, 3},
        {4, 5, 6},
        {7, 8, 9}
    };
    
    // In ma trận
    cout << "Ma tran:" << endl;
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j < 3; j++) {
            cout << matrix[i][j] << " ";
        }
        cout << endl;
    }
    
    // Tính tổng đường chéo chính
    int sum = 0;
    for (int i = 0; i < 3; i++) {
        sum += matrix[i][i];
    }
    cout << "Tong duong cheo: " << sum << endl;
    
    return 0;
}`,
        },
        {
          title: 'Chuỗi Ký Tự (String)',
          content: `String là kiểu dữ liệu dùng để lưu trữ và xử lý văn bản.

Để sử dụng string, cần: #include <string>

Các thao tác cơ bản:
• length() hoặc size(): Độ dài chuỗi
• + : Nối chuỗi
• [i]: Truy cập ký tự thứ i
• substr(): Lấy chuỗi con`,
          example: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string name = "Nguyen Van A";
    string greeting = "Xin chao, ";
    
    // Nối chuỗi
    string fullGreeting = greeting + name;
    cout << fullGreeting << endl;
    
    // Độ dài chuỗi
    cout << "Do dai: " << name.length() << endl;
    
    // Truy cập ký tự
    cout << "Ky tu dau: " << name[0] << endl;
    
    // Chuỗi con (từ vị trí 7, lấy 3 ký tự)
    cout << "Substring: " << name.substr(7, 3) << endl;
    
    return 0;
}`,
        },
        {
          title: 'Xử Lý Chuỗi Nâng Cao',
          content: `Các hàm xử lý chuỗi hữu ích:

• find(str): Tìm vị trí xuất hiện của chuỗi con
• replace(pos, len, str): Thay thế
• insert(pos, str): Chèn chuỗi
• erase(pos, len): Xóa
• compare(str): So sánh chuỗi
• to_string(num): Chuyển số thành chuỗi`,
          example: `#include <iostream>
#include <string>
using namespace std;

int main() {
    string text = "Hello World";
    
    // Tìm kiếm
    size_t pos = text.find("World");
    if (pos != string::npos) {
        cout << "Tim thay tai vi tri: " << pos << endl;
    }
    
    // Thay thế
    text.replace(6, 5, "C++");
    cout << text << endl;  // Hello C++
    
    // Chuyển số thành chuỗi
    int num = 123;
    string numStr = to_string(num);
    cout << "String: " << numStr << endl;
    
    // So sánh chuỗi
    string s1 = "apple", s2 = "banana";
    if (s1 < s2) {
        cout << s1 << " nho hon " << s2 << endl;
    }
    
    return 0;
}`,
        },
      ],
      summary: `Bạn đã học được:
• Mảng 1 chiều để lưu trữ dãy số
• Mảng 2 chiều để biểu diễn ma trận
• String và các thao tác xử lý chuỗi cơ bản
• Các hàm xử lý chuỗi nâng cao

Hãy thực hành nhiều bài tập về mảng và chuỗi!`,
    },
  },
  {
    id: '4',
    title: 'Sắp xếp và Tìm kiếm',
    description: 'Nắm vững các thuật toán tìm kiếm và sắp xếp',
    level: 4,
    topics: ['Binary Search', 'Bubble Sort', 'Quick Sort', 'Merge Sort'],
    problemCount: 16,
    completed: false,
    locked: false,
    category: 'Tìm kiếm',
    theory: {
      introduction: `Thuật toán sắp xếp và tìm kiếm là nền tảng quan trọng trong khoa học máy tính.

Hiểu rõ các thuật toán này giúp bạn:
• Tối ưu hóa hiệu suất chương trình
• Giải quyết các bài toán phức tạp
• Nắm vững phân tích độ phức tạp thuật toán`,
      concepts: [
        {
          title: 'Tìm Kiếm Tuyến Tính (Linear Search)',
          content: `Tìm kiếm tuyến tính là thuật toán đơn giản nhất, duyệt qua từng phần tử trong mảng để tìm giá trị cần tìm.

Độ phức tạp: O(n)
Ưu điểm: Đơn giản, hoạt động với mảng chưa sắp xếp
Nhược điểm: Chậm với dữ liệu lớn`,
          example: `#include <iostream>
using namespace std;

int linearSearch(int arr[], int n, int x) {
    for (int i = 0; i < n; i++) {
        if (arr[i] == x) {
            return i;  // Trả về vị trí tìm thấy
        }
    }
    return -1;  // Không tìm thấy
}

int main() {
    int arr[] = {10, 23, 45, 70, 11, 15};
    int n = 6;
    int x = 70;
    
    int result = linearSearch(arr, n, x);
    if (result != -1) {
        cout << "Tim thay tai vi tri: " << result << endl;
    } else {
        cout << "Khong tim thay!" << endl;
    }
    
    return 0;
}`,
        },
        {
          title: 'Tìm Kiếm Nhị Phân (Binary Search)',
          content: `Tìm kiếm nhị phân là thuật toán hiệu quả cho mảng đã sắp xếp. Chia đôi không gian tìm kiếm sau mỗi bước.

Độ phức tạp: O(log n)
Điều kiện: Mảng phải được sắp xếp
Nguyên lý: So sánh giá trị giữa, loại bỏ nửa không chứa kết quả`,
          example: `#include <iostream>
using namespace std;

int binarySearch(int arr[], int n, int x) {
    int left = 0, right = n - 1;
    
    while (left <= right) {
        int mid = left + (right - left) / 2;
        
        if (arr[mid] == x) {
            return mid;
        }
        
        if (arr[mid] < x) {
            left = mid + 1;  // Tìm bên phải
        } else {
            right = mid - 1;  // Tìm bên trái
        }
    }
    
    return -1;  // Không tìm thấy
}

int main() {
    int arr[] = {2, 5, 8, 12, 16, 23, 38, 45, 56, 67, 78};
    int n = 11;
    int x = 23;
    
    int result = binarySearch(arr, n, x);
    if (result != -1) {
        cout << "Tim thay tai vi tri: " << result << endl;
    } else {
        cout << "Khong tim thay!" << endl;
    }
    
    return 0;
}`,
        },
        {
          title: 'Sắp Xếp Nổi Bọt (Bubble Sort)',
          content: `Bubble Sort là thuật toán sắp xếp đơn giản. So sánh các cặp phần tử liền kề và hoán đổi nếu sai thứ tự.

Độ phức tạp: O(n²)
Ưu điểm: Dễ hiểu, dễ cài đặt
Nhược điểm: Chậm với dữ liệu lớn`,
          example: `#include <iostream>
using namespace std;

void bubbleSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        
        for (int j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                // Hoán đổi
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
                swapped = true;
            }
        }
        
        // Nếu không có hoán đổi, mảng đã sắp xếp
        if (!swapped) break;
    }
}

int main() {
    int arr[] = {64, 34, 25, 12, 22, 11, 90};
    int n = 7;
    
    bubbleSort(arr, n);
    
    cout << "Mang sau khi sap xep: ";
    for (int i = 0; i < n; i++) {
        cout << arr[i] << " ";
    }
    cout << endl;
    
    return 0;
}`,
        },
        {
          title: 'Sắp Xếp Chọn (Selection Sort)',
          content: `Selection Sort tìm phần tử nhỏ nhất và đặt vào đầu dãy chưa sắp xếp.

Độ phức tạp: O(n²)
Ưu điểm: Số lần hoán đổi ít
Nhược điểm: Không hiệu quả với dữ liệu lớn`,
          example: `#include <iostream>
using namespace std;

void selectionSort(int arr[], int n) {
    for (int i = 0; i < n - 1; i++) {
        int minIdx = i;
        
        // Tìm phần tử nhỏ nhất
        for (int j = i + 1; j < n; j++) {
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
            }
        }
        
        // Hoán đổi
        if (minIdx != i) {
            int temp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = temp;
        }
    }
}

int main() {
    int arr[] = {64, 25, 12, 22, 11};
    int n = 5;
    
    selectionSort(arr, n);
    
    cout << "Mang sau khi sap xep: ";
    for (int i = 0; i < n; i++) {
        cout << arr[i] << " ";
    }
    cout << endl;
    
    return 0;
}`,
        },
      ],
      summary: `Bạn đã nắm được:
• Tìm kiếm tuyến tính và nhị phân
• Các thuật toán sắp xếp cơ bản (Bubble Sort, Selection Sort)
• Phân tích độ phức tạp thuật toán
• Cách chọn thuật toán phù hợp cho từng bài toán

Tiếp tục thực hành để thành thạo!`,
    },
  },
  {
    id: '5',
    title: 'Cấu trúc dữ liệu cơ bản',
    description: 'Stack, Queue và Set, Map',
    level: 5,
    topics: ['Stack', 'Queue', 'Set', 'Map'],
    problemCount: 22,
    completed: false,
    locked: false,
    category: 'Stack',
    theory: {
      introduction: `Cấu trúc dữ liệu là cách tổ chức và lưu trữ dữ liệu hiệu quả.

Trong lộ trình này, bạn sẽ học về các cấu trúc dữ liệu quan trọng:
• Stack (Ngăn xếp)
• Queue (Hàng đợi)
• Set (Tập hợp)
• Map (Ánh xạ)`,
      concepts: [
        {
          title: 'Stack (Ngăn Xếp)',
          content: `Stack là cấu trúc dữ liệu LIFO (Last In First Out - Vào sau ra trước).

Các thao tác chính:
• push(): Thêm phần tử vào đỉnh
• pop(): Lấy phần tử ở đỉnh ra
• top(): Xem phần tử ở đỉnh
• empty(): Kiểm tra rỗng
• size(): Kích thước

Ứng dụng: Đảo ngược, kiểm tra ngoặc đúng, undo/redo`,
          example: `#include <iostream>
#include <stack>
using namespace std;

int main() {
    stack<int> st;
    
    // Thêm phần tử
    st.push(10);
    st.push(20);
    st.push(30);
    
    cout << "Dinh stack: " << st.top() << endl;  // 30
    cout << "Kich thuoc: " << st.size() << endl;  // 3
    
    // Lấy phần tử ra
    while (!st.empty()) {
        cout << st.top() << " ";
        st.pop();
    }
    cout << endl;  // In ra: 30 20 10
    
    return 0;
}`,
        },
        {
          title: 'Queue (Hàng Đợi)',
          content: `Queue là cấu trúc dữ liệu FIFO (First In First Out - Vào trước ra trước).

Các thao tác chính:
• push(): Thêm phần tử vào cuối
• pop(): Lấy phần tử ở đầu ra
• front(): Xem phần tử đầu
• back(): Xem phần tử cuối
• empty(): Kiểm tra rỗng

Ứng dụng: Xử lý công việc theo thứ tự, BFS`,
          example: `#include <iostream>
#include <queue>
using namespace std;

int main() {
    queue<int> q;
    
    // Thêm phần tử
    q.push(10);
    q.push(20);
    q.push(30);
    
    cout << "Dau queue: " << q.front() << endl;  // 10
    cout << "Cuoi queue: " << q.back() << endl;  // 30
    
    // Lấy phần tử ra
    while (!q.empty()) {
        cout << q.front() << " ";
        q.pop();
    }
    cout << endl;  // In ra: 10 20 30
    
    return 0;
}`,
        },
        {
          title: 'Set (Tập Hợp)',
          content: `Set lưu trữ các phần tử duy nhất và tự động sắp xếp.

Các thao tác chính:
• insert(): Thêm phần tử
• erase(): Xóa phần tử
• find(): Tìm phần tử
• count(): Đếm số lần xuất hiện (0 hoặc 1)
• size(): Kích thước

Độ phức tạp: O(log n)
Ứng dụng: Loại bỏ phần tử trùng, kiểm tra tồn tại`,
          example: `#include <iostream>
#include <set>
using namespace std;

int main() {
    set<int> s;
    
    // Thêm phần tử
    s.insert(10);
    s.insert(20);
    s.insert(10);  // Trùng, không thêm
    s.insert(15);
    
    cout << "Kich thuoc: " << s.size() << endl;  // 3
    
    // Duyệt set (tự động sắp xếp)
    for (int x : s) {
        cout << x << " ";
    }
    cout << endl;  // 10 15 20
    
    // Tìm kiếm
    if (s.find(15) != s.end()) {
        cout << "Tim thay 15" << endl;
    }
    
    // Xóa
    s.erase(15);
    
    return 0;
}`,
        },
        {
          title: 'Map (Ánh Xạ)',
          content: `Map lưu trữ các cặp key-value, tự động sắp xếp theo key.

Các thao tác chính:
• map[key] = value: Gán giá trị
• insert(): Thêm cặp key-value
• erase(): Xóa
• find(): Tìm key
• count(): Kiểm tra key tồn tại

Độ phức tạp: O(log n)
Ứng dụng: Đếm tần suất, tra cứu nhanh`,
          example: `#include <iostream>
#include <map>
#include <string>
using namespace std;

int main() {
    map<string, int> scores;
    
    // Thêm dữ liệu
    scores["An"] = 95;
    scores["Binh"] = 87;
    scores["Chi"] = 92;
    
    // Truy cập
    cout << "Diem cua An: " << scores["An"] << endl;
    
    // Duyệt map
    for (auto pair : scores) {
        cout << pair.first << ": " << pair.second << endl;
    }
    
    // Kiểm tra tồn tại
    if (scores.count("Binh")) {
        cout << "Binh co trong danh sach" << endl;
    }
    
    // Đếm tần suất
    string text = "hello world";
    map<char, int> freq;
    for (char c : text) {
        freq[c]++;
    }
    
    return 0;
}`,
        },
      ],
      summary: `Bạn đã nắm được các cấu trúc dữ liệu quan trọng:
• Stack với cơ chế LIFO
• Queue với cơ chế FIFO
• Set cho tập hợp không trùng lặp
• Map cho ánh xạ key-value

Thực hành nhiều để hiểu sâu hơn về từng cấu trúc!`,
    },
  },
  {
    id: '6',
    title: 'Đệ quy và Quay lui',
    description: 'Giải quyết bài toán bằng phương pháp đệ quy',
    level: 6,
    topics: ['Đệ quy cơ bản', 'Backtracking', 'Tổ hợp', 'Hoán vị'],
    problemCount: 18,
    completed: false,
    locked: true,
    category: 'Đệ quy',
    theory: {
      introduction: `Đệ quy là kỹ thuật lập trình mà hàm gọi chính nó để giải quyết bài toán.

Trong lộ trình này, bạn sẽ học:
• Khái niệm và cách hoạt động của đệ quy
• Kỹ thuật quay lui (Backtracking)
• Giải các bài toán tổ hợp, hoán vị`,
      concepts: [
        {
          title: 'Đệ Quy Cơ Bản',
          content: `Đệ quy bao gồm:
• Base case: Điều kiện dừng
• Recursive case: Gọi lại hàm với tham số nhỏ hơn

Ví dụ: Tính giai thừa n! = n × (n-1)!`,
          example: `#include <iostream>
using namespace std;

// Tính giai thừa
int factorial(int n) {
    // Base case
    if (n <= 1) return 1;
    
    // Recursive case
    return n * factorial(n - 1);
}

// Tính Fibonacci
int fibonacci(int n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

int main() {
    cout << "5! = " << factorial(5) << endl;  // 120
    cout << "F(7) = " << fibonacci(7) << endl;  // 13
    
    return 0;
}`,
        },
      ],
      summary: `Đệ quy là kỹ thuật mạnh mẽ nhưng cần thận trọng với điều kiện dừng và tối ưu hóa.`,
    },
  },
  {
    id: '7',
    title: 'Quy hoạch động',
    description: 'Kỹ thuật tối ưu hóa bài toán',
    level: 7,
    topics: ['DP cơ bản', 'DP 2D', 'Optimization', 'Memoization'],
    problemCount: 25,
    completed: false,
    locked: true,
    category: 'Quy hoạch động',
    theory: {
      introduction: `Quy hoạch động (Dynamic Programming) là kỹ thuật tối ưu hóa các bài toán có tính chất con tối ưu và chồng chéo.

Nguyên lý: Lưu trữ kết quả của các bài toán con để tránh tính toán lại.`,
      concepts: [
        {
          title: 'Quy Hoạch Động Cơ Bản',
          content: `DP giải quyết bài toán bằng cách:
1. Chia thành các bài toán con nhỏ hơn
2. Lưu trữ kết quả trong bảng
3. Sử dụng kết quả đã lưu để tính toán

Ví dụ: Fibonacci với DP`,
          example: `#include <iostream>
using namespace std;

int fibonacci(int n) {
    int dp[n + 1];
    dp[0] = 0;
    dp[1] = 1;
    
    for (int i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2];
    }
    
    return dp[n];
}

int main() {
    cout << "F(10) = " << fibonacci(10) << endl;
    return 0;
}`,
        },
      ],
      summary: `Quy hoạch động giúp giải các bài toán phức tạp một cách hiệu quả bằng cách lưu trữ kết quả trung gian.`,
    },
  },
];