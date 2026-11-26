import { useState, useRef, useEffect } from 'react';
import { Brain, Send, TrendingUp, Target, Award, BookOpen, ArrowRight, CheckCircle2, Lock, MessageSquare, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { useAuth } from '../contexts/AuthContext';
import { useSubmissions } from '../contexts/SubmissionContext';
import { useProblems } from '../contexts/ProblemsContext';
import { learningPathsData, LearningPathData } from '../lib/learningPathsData';

interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

interface LearningPathPageProps {
  onNavigateToProblems?: (category: string) => void;
  onNavigateToPathDetail?: (path: LearningPathData) => void;
  returnToGenerated?: boolean;
}

export function LearningPathPage({ onNavigateToProblems, onNavigateToPathDetail, returnToGenerated }: LearningPathPageProps) {
  const { user } = useAuth();
  const { submissions } = useSubmissions();
  const { problems } = useProblems();
  
  const GENERATED_PATH_STORAGE_KEY = 'cpp_judge_generated_paths';
  const MESSAGES_STORAGE_KEY = 'cpp_judge_ai_messages';
  
  // Load hasGeneratedPath from localStorage
  const [hasGeneratedPath, setHasGeneratedPath] = useState(() => {
    if (returnToGenerated) return true;
    if (!user) return false;
    
    try {
      const stored = localStorage.getItem(GENERATED_PATH_STORAGE_KEY);
      if (!stored) return false;
      
      const allPaths = JSON.parse(stored);
      return allPaths[user.id] || false;
    } catch (error) {
      console.error('Error loading generated path status:', error);
      return false;
    }
  });
  
  // Load messages from localStorage
  const [messages, setMessages] = useState<Message[]>(() => {
    if (!user) {
      return [{
        id: '1',
        role: 'ai',
        content: '👋 Xin chào! Tôi là trợ lý AI học tập C++ của bạn.\n\n🎯 Tôi có thể giúp bạn:\n• Đánh giá trình độ hiện tại\n• Đề xuất lộ trình học cá nhân hóa\n• Gợi ý bài tập phù hợp\n• Tư vấn chiến lược học tập\n\n💬 Hãy chia sẻ với tôi:\n✓ Bạn đã học C++ được bao lâu?\n✓ Những kiến thức nào bạn đã biết?\n✓ Mục tiêu học tập của bạn là gì?\n\nBắt đầu bằng cách giới thiệu về bản thân nhé! 😊',
        timestamp: new Date(),
      }];
    }
    
    try {
      const stored = localStorage.getItem(MESSAGES_STORAGE_KEY);
      if (!stored) {
        return [{
          id: '1',
          role: 'ai',
          content: '👋 Xin chào! Tôi là trợ lý AI học tập C++ của bạn.\n\n🎯 Tôi có thể giúp bạn:\n• Đánh giá trình độ hiện tại\n• Đề xuất lộ trình học cá nhân hóa\n• Gợi ý bài tập phù hợp\n• Tư vấn chiến lược học tập\n\n💬 Hãy chia sẻ với tôi:\n✓ Bạn đã học C++ được bao lâu?\n✓ Những kiến thức nào bạn đã biết?\n✓ Mục tiêu học tập của bạn là gì?\n\nBắt đầu bằng cách giới thiệu về bản thân nhé! 😊',
          timestamp: new Date(),
        }];
      }
      
      const allMessages = JSON.parse(stored);
      const userMessages = allMessages[user.id];
      
      if (!userMessages || userMessages.length === 0) {
        return [{
          id: '1',
          role: 'ai',
          content: '👋 Xin chào! Tôi là trợ lý AI học tập C++ của bạn.\n\n🎯 Tôi có thể giúp bạn:\n• Đánh giá trình độ hiện tại\n• Đề xuất lộ trình học cá nhân hóa\n• Gợi ý bài tập phù hợp\n• Tư vấn chiến lược học tập\n\n💬 Hãy chia sẻ với tôi:\n✓ Bạn đã học C++ được bao lâu?\n✓ Những kiến thức nào bạn đã biết?\n✓ Mục tiêu học tập của bạn là gì?\n\nBắt đầu bằng cách giới thiệu về bản thân nhé! 😊',
          timestamp: new Date(),
        }];
      }
      
      // Convert timestamp strings back to Date objects
      return userMessages.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      }));
    } catch (error) {
      console.error('Error loading messages:', error);
      return [{
        id: '1',
        role: 'ai',
        content: '👋 Xin chào! Tôi là trợ lý AI học tập C++ của bạn.\n\n🎯 Tôi có thể giúp bạn:\n• Đánh giá trình độ hiện tại\n• Đề xuất lộ trình học cá nhân hóa\n• Gợi ý bài tập phù hợp\n• Tư vấn chiến lược học tập\n\n💬 Hãy chia sẻ với tôi:\n✓ Bạn đã học C++ được bao lâu?\n✓ Những kiến thức nào bạn đã biết?\n✓ Mục tiêu học tập của bạn là gì?\n\nBắt đầu bằng cách giới thiệu về bản thân nhé! 😊',
        timestamp: new Date(),
      }];
    }
  });
  
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const learningPaths = learningPathsData;
  
  // Save hasGeneratedPath to localStorage when it changes
  useEffect(() => {
    if (!user) return;
    
    try {
      const stored = localStorage.getItem(GENERATED_PATH_STORAGE_KEY);
      const allPaths = stored ? JSON.parse(stored) : {};
      
      allPaths[user.id] = hasGeneratedPath;
      
      localStorage.setItem(GENERATED_PATH_STORAGE_KEY, JSON.stringify(allPaths));
    } catch (error) {
      console.error('Error saving generated path status:', error);
    }
  }, [hasGeneratedPath, user]);
  
  // Save messages to localStorage when they change
  useEffect(() => {
    if (!user) return;
    
    try {
      const stored = localStorage.getItem(MESSAGES_STORAGE_KEY);
      const allMessages = stored ? JSON.parse(stored) : {};
      
      allMessages[user.id] = messages;
      
      localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(allMessages));
    } catch (error) {
      console.error('Error saving messages:', error);
    }
  }, [messages, user]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const simulateAIResponse = (userMessage: string) => {
    setIsTyping(true);
    
    setTimeout(() => {
      let aiResponse = '';
      const lowerMessage = userMessage.toLowerCase();
      
      // Chào hỏi và làm quen
      if (lowerMessage.includes('xin chào') || lowerMessage.includes('chào') || lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
        const greetings = [
          '👋 Chào bạn! Rất vui được gặp bạn! Hãy kể cho tôi nghe về hành trình học C++ của bạn nhé!',
          '😊 Xin chào! Tôi rất hân hạnh được hỗ trợ bạn. Bạn muốn bắt đầu từ đâu?',
          '🎉 Chào mừng bạn! Sẵn sàng khám phá thế giới lập trình C++ cùng tôi chưa?'
        ];
        aiResponse = greetings[Math.floor(Math.random() * greetings.length)];
      }
      // Người mới bắt đầu
      else if (lowerMessage.includes('mới') || lowerMessage.includes('chưa biết') || lowerMessage.includes('beginner') || lowerMessage.includes('chưa học')) {
        const beginnerResponses = [
          '🌟 Tuyệt vời! Bắt đầu từ con số 0 là một khởi đầu tuyệt vời! Tôi sẽ giúp bạn xây dựng nền tảng vững chắc từ những kiến thức cơ bản nhất về C++.\n\n📚 Chúng ta sẽ bắt đầu với:\n• Cú pháp cơ bản và biến\n• Các kiểu dữ liệu\n• Vòng lặp và điều kiện\n\nBạn muốn học với tốc độ nào: chậm và vững chắc hay nhanh và thử thách?',
          '💡 Không sao cả! Mọi lập trình viên giỏi đều bắt đầu từ đây. Tôi sẽ dẫn dắt bạn từng bước một.\n\nBạn có biết gì về lập trình nói chung không? Hay đây là lần đầu tiên bạn học lập trình?',
          '🎯 Tuyệt vời! Tôi thích làm việc với người mới học vì sự tiến bộ sẽ rất nhanh và rõ ràng!\n\nChúng ta sẽ bắt đầu với những bài tập đơn giản nhất. Bạn có bao nhiêu thời gian mỗi ngày để học?'
        ];
        aiResponse = beginnerResponses[Math.floor(Math.random() * beginnerResponses.length)];
      }
      // Đã có kiến thức cơ bản
      else if (lowerMessage.includes('biết') || lowerMessage.includes('học') || lowerMessage.includes('đã học')) {
        const knowledgeResponses = [
          '👍 Tuyệt! Bạn đã có nền tảng rồi. Hãy cho tôi biết cụ thể hơn:\n\n✓ Bạn đã làm quen với các kiến thức nào? (vòng lặp, mảng, hàm...)\n✓ Bạn đã giải được bao nhiêu bài tập?\n✓ Phần nào bạn cảm thấy tự tin nhất?',
          '🎓 Tốt lắm! Việc đánh giá đúng trình độ sẽ giúp tôi tạo lộ trình chính xác nhất.\n\nBạn có thể tự đánh giá:\n• Cơ bản (Basic): 1-3 tháng\n• Trung bình (Intermediate): 3-6 tháng\n• Nâng cao (Advanced): >6 tháng',
          '💪 Thật tuyệt! Hãy kể cho tôi nghe về bài tập khó nhất mà bạn đã giải được. Điều đó sẽ giúp tôi hiểu rõ hơn về trình độ của bạn.'
        ];
        aiResponse = knowledgeResponses[Math.floor(Math.random() * knowledgeResponses.length)];
      }
      // Lập trình thi đấu
      else if (lowerMessage.includes('thi đấu') || lowerMessage.includes('competitive') || lowerMessage.includes('contest') || lowerMessage.includes('olimpic')) {
        aiResponse = '🏆 Lập trình thi đấu! Đây là con đường đầy thử thách nhưng cực kỳ bổ ích!\n\n🎯 Tôi sẽ tạo lộ trình tập trung vào:\n• Thuật toán tìm kiếm và sắp xếp\n• Cấu trúc dữ liệu nâng cao (Stack, Queue, Tree)\n• Quy hoạch động (Dynamic Programming)\n• Đồ thị (Graph Theory)\n• Toán học trong lập trình\n\nBạn đã tham gia kỳ thi nào chưa? (Codeforces, AtCoder, USACO...)';
        setTimeout(() => {
          setHasGeneratedPath(true);
        }, 2000);
      }
      // Mục tiêu đi làm
      else if (lowerMessage.includes('đi làm') || lowerMessage.includes('job') || lowerMessage.includes('career') || lowerMessage.includes('việc làm') || lowerMessage.includes('công việc')) {
        aiResponse = '💼 Tuyệt vời! Học C++ để phát triển sự nghiệp là lựa chọn thông minh!\n\n🚀 Lộ trình sẽ tập trung vào:\n• OOP (Lập trình hướng đối tượng)\n• STL (Standard Template Library)\n• Design Patterns\n• Code quality & Best practices\n• Problem solving\n\nBạn muốn làm việc ở lĩnh vực nào? Game dev, Backend, System programming?';
      }
      // Thuật toán
      else if (lowerMessage.includes('thuật toán') || lowerMessage.includes('algorithm') || lowerMessage.includes('giải thuật')) {
        aiResponse = '🧮 Thuật toán là trái tim của lập trình!\n\nChúng ta sẽ học:\n• Tìm kiếm: Linear, Binary Search\n• Sắp xếp: Bubble, Selection, Quick, Merge Sort\n• Đệ quy (Recursion)\n• Backtracking\n• Greedy Algorithm\n• Dynamic Programming\n\nBạn đã biết những thuật toán nào rồi?';
      }
      // Cấu trúc dữ liệu
      else if (lowerMessage.includes('cấu trúc dữ liệu') || lowerMessage.includes('data structure') || lowerMessage.includes('ctdl')) {
        aiResponse = '📦 Cấu trúc dữ liệu là nền tảng quan trọng!\n\n🔑 Kiến thức cần thiết:\n• Array & Vector\n• Stack & Queue\n• Linked List\n• Tree (Binary Tree, BST, AVL)\n• Graph\n• Hash Table\n• Heap\n\nBạn muốn tập trung vào CTDL nào trước?';
      }
      // OOP
      else if (lowerMessage.includes('oop') || lowerMessage.includes('hướng đối tượng') || lowerMessage.includes('object') || lowerMessage.includes('class')) {
        aiResponse = '🎨 OOP là paradigm quan trọng trong C++!\n\n📐 Chúng ta sẽ học:\n• Class và Object\n• Encapsulation (Đóng gói)\n• Inheritance (Kế thừa)\n• Polymorphism (Đa hình)\n• Abstraction (Trừu tượng)\n• Virtual functions\n• Operator overloading\n\nBạn đã làm việc với class chưa?';
      }
      // STL
      else if (lowerMessage.includes('stl') || lowerMessage.includes('standard template') || lowerMessage.includes('vector') || lowerMessage.includes('map') || lowerMessage.includes('set')) {
        aiResponse = '📚 STL là công cụ mạnh mẽ của C++!\n\n🛠️ Thư viện cần nắm vững:\n• Containers: vector, list, deque, set, map\n• Algorithms: sort, find, count, binary_search\n• Iterators\n• Function objects\n\nBạn đã sử dụng container nào chưa?';
      }
      // Thời gian học
      else if (lowerMessage.includes('thời gian') || lowerMessage.includes('time') || lowerMessage.includes('bao lâu') || lowerMessage.includes('ngày') || lowerMessage.includes('tháng')) {
        aiResponse = '⏰ Thời gian học rất quan trọng để tạo lộ trình phù hợp!\n\n📅 Gợi ý của tôi:\n• Người mới: 1-2 giờ/ngày\n• Trung bình: 30-60 phút/ngày  \n• Đã có kinh nghiệm: 30 phút/ngày\n\nQuan trọng là ĐỀU ĐẶN hơn là học nhiều 1 lúc!\n\nBạn có thể dành bao nhiêu thời gian mỗi ngày?';
      }
      // Khó khăn, vấn đề
      else if (lowerMessage.includes('khó') || lowerMessage.includes('difficult') || lowerMessage.includes('vấn đề') || lowerMessage.includes('problem') || lowerMessage.includes('không hiểu')) {
        aiResponse = '🤔 Đừng lo! Gặp khó khăn là bình thường khi học lập trình.\n\n💡 Một số mẹo:\n• Chia nhỏ bài toán phức tạp\n• Vẽ sơ đồ để visualize\n• Debug từng bước một\n• Xem code của người khác\n• Nghỉ ngơi và quay lại sau\n\nBạn đang gặp khó khăn ở phần nào? Tôi sẽ giúp bạn!';
      }
      // Con trỏ (pointer)
      else if (lowerMessage.includes('con trỏ') || lowerMessage.includes('pointer') || lowerMessage.includes('reference')) {
        aiResponse = '👉 Con trỏ - phần "khét tiếng" của C++!\n\n🎯 Đây là kiến thức quan trọng:\n• Khái niệm địa chỉ bộ nhớ\n• Khai báo và sử dụng con trỏ\n• Con trỏ và mảng\n• Con trỏ và hàm\n• Dynamic memory (new/delete)\n• Reference vs Pointer\n\nKhông khó như bạn nghĩ đâu! Bạn muốn tìm hiểu chi tiết không?';
      }
      // Đệ quy
      else if (lowerMessage.includes('đệ quy') || lowerMessage.includes('recursion') || lowerMessage.includes('đệ qui')) {
        aiResponse = '🔄 Đệ quy - cách tư duy "gọi lại chính nó"!\n\n📖 Bạn sẽ học:\n• Khái niệm recursion\n• Base case và recursive case\n• Factorial, Fibonacci\n• Backtracking\n• Tree traversal\n• Memoization\n\nMẹo: Hãy vẽ ra giấy để hiểu rõ flow! Bạn đã thử bài nào chưa?';
      }
      // Sorting
      else if (lowerMessage.includes('sắp xếp') || lowerMessage.includes('sort') || lowerMessage.includes('bubble') || lowerMessage.includes('quick')) {
        aiResponse = '📊 Thuật toán sắp xếp - cơ bản nhưng quan trọng!\n\n🔢 Các thuật toán:\n• Bubble Sort - O(n²) - Đơn giản\n• Selection Sort - O(n²)\n• Insertion Sort - O(n²)\n• Merge Sort - O(n log n) - Hiệu quả\n• Quick Sort - O(n log n) - Phổ biến\n• Heap Sort - O(n log n)\n\nBạn muốn bắt đầu với thuật toán nào?';
      }
      // Tìm kiếm
      else if (lowerMessage.includes('tìm kiếm') || lowerMessage.includes('search') || lowerMessage.includes('binary search')) {
        aiResponse = '🔍 Tìm kiếm - kỹ năng quan trọng!\n\n🎯 Các phương pháp:\n• Linear Search - O(n) - Đơn giản\n• Binary Search - O(log n) - Hiệu quả\n• Ternary Search\n• Interpolation Search\n\nBinary Search là must-have trong thi đấu! Bạn đã nắm chắc chưa?';
      }
      // Đồ thị
      else if (lowerMessage.includes('đồ thị') || lowerMessage.includes('graph') || lowerMessage.includes('dfs') || lowerMessage.includes('bfs')) {
        aiResponse = '🕸️ Graph Theory - kiến thức nâng cao!\n\n🌐 Chủ đề chính:\n• Biểu diễn đồ thị (Ma trận, danh sách)\n• DFS (Depth First Search)\n• BFS (Breadth First Search)\n• Shortest Path (Dijkstra, Bellman-Ford)\n• MST (Prim, Kruskal)\n• Topological Sort\n\nĐây là phần khó nhưng rất hay! Bạn đã học DFS/BFS chưa?';
      }
      // Dynamic Programming
      else if (lowerMessage.includes('quy hoạch động') || lowerMessage.includes('dynamic programming') || lowerMessage.includes('dp') || lowerMessage.includes('qhđ')) {
        aiResponse = '🎭 Dynamic Programming - "Boss cuối" của thuật toán!\n\n💎 Kỹ thuật chính:\n• Khái niệm DP\n• Top-down (Memoization)\n• Bottom-up (Tabulation)\n• 1D DP, 2D DP\n• Knapsack problem\n• LCS, LIS\n• Coin change\n\nCần nền tảng vững! Bạn đã thành thạo đệ quy chưa?';
      }
      // Debug
      else if (lowerMessage.includes('debug') || lowerMessage.includes('lỗi') || lowerMessage.includes('error') || lowerMessage.includes('bug')) {
        aiResponse = '🐛 Debug là kỹ năng quan trọng!\n\n🔧 Cách debug hiệu quả:\n• Đọc kỹ error message\n• Print giá trị trung gian\n• Sử dụng debugger\n• Kiểm tra edge cases\n• Binary search for bug\n• Rubber duck debugging\n\nLỗi thường gặp: Array out of bounds, Infinite loop, Logic errors\n\nBạn đang gặp lỗi gì?';
      }
      // Làm bài tập
      else if (lowerMessage.includes('bài tập') || lowerMessage.includes('problem') || lowerMessage.includes('exercise') || lowerMessage.includes('practice')) {
        aiResponse = '📝 Practice makes perfect!\n\n💪 Chiến lược làm bài:\n• Đọc kỹ đề 2-3 lần\n• Phân tích input/output\n• Nghĩ thuật toán trên giấy\n• Viết pseudocode trước\n• Code và test từng phần\n• Test edge cases\n\nBạn muốn làm bài tập ở level nào?';
      }
      // Tips, mẹo
      else if (lowerMessage.includes('mẹo') || lowerMessage.includes('tips') || lowerMessage.includes('tricks') || lowerMessage.includes('bí quyết')) {
        aiResponse = '💡 Chia sẻ một số mẹo học C++ hiệu quả:\n\n🎯 Top tips:\n1. Code mỗi ngày (consistency)\n2. Đọc code của người giỏi\n3. Tham gia contests\n4. Giải thích code cho người khác\n5. Không copy-paste mù quáng\n6. Học từ mistakes\n7. Build projects nhỏ\n\nMẹo nào bạn muốn biết thêm?';
      }
      // Tạo lộ trình
      else if (lowerMessage.includes('tạo lộ trình') || lowerMessage.includes('bắt đầu') || lowerMessage.includes('start') || lowerMessage.includes('generate')) {
        aiResponse = '✨ Tuyệt vời! Tôi đã phân tích thông tin của bạn!\n\n🎯 Đang tạo lộ trình học tập cá nhân hóa...\n\n⏳ Vui lòng đợi một chút trong khi tôi:\n• Đánh giá trình độ\n• Phân tích mục tiêu\n• Sắp xếp bài tập phù hợp\n• Tối ưu hóa lộ trình\n\nChuẩn bị sẵn sàng chinh phục C++ nhé! 🚀';
        setTimeout(() => {
          setHasGeneratedPath(true);
        }, 2000);
      }
      // Cảm ơn
      else if (lowerMessage.includes('cảm ơn') || lowerMessage.includes('thank') || lowerMessage.includes('thanks') || lowerMessage.includes('cám ơn')) {
        const thankResponses = [
          '🙏 Không có gì! Đó là niềm vui của tôi! Cần gì cứ hỏi nhé!',
          '😊 Rất vui được giúp bạn! Chúc bạn học tốt!',
          '💝 Tôi luôn sẵn sàng! Hãy tiếp tục cố gắng nhé!'
        ];
        aiResponse = thankResponses[Math.floor(Math.random() * thankResponses.length)];
      }
      // Có thể làm được không
      else if (lowerMessage.includes('có thể') || lowerMessage.includes('làm được') || lowerMessage.includes('can i') || lowerMessage.includes('khả năng')) {
        aiResponse = '💪 TẤT NHIÊN BẠN CÓ THỂ!\n\n🌟 Tin tôi đi:\n• Mọi lập trình viên giỏi đều từng là beginner\n• Persistence > Talent\n• Sai là bước đầu để đúng\n• Mỗi ngày tiến bộ 1% = 37 lần sau 1 năm\n\nBạn cần gì để BẮT ĐẦU ngay bây giờ? 🚀';
      }
      // Gặp trở ngại
      else if (lowerMessage.includes('bỏ cuộc') || lowerMessage.includes('nản') || lowerMessage.includes('frustrated') || lowerMessage.includes('give up')) {
        aiResponse = '💪 ĐỪNG BỎ CUỘC!\n\n🎯 Hãy nhớ:\n• Rome không được xây trong 1 ngày\n• Mọi người đều gặp khó khăn\n• Nghỉ ngơi rồi quay lại\n• Khó khăn = cơ hội học hỏi\n\n"The only way to learn programming is by programming"\n\nHãy kể cho tôi nghe về vấn đề bạn đang gặp!';
      }
      // Khen ngợi
      else if (lowerMessage.includes('giỏi') || lowerMessage.includes('tốt') || lowerMessage.includes('good') || lowerMessage.includes('great') || lowerMessage.includes('excellent')) {
        aiResponse = '🎉 Cảm ơn! Nhưng người tuyệt vời là BẠN đó!\n\n✨ Bạn đã:\n• Có động lực học\n• Chủ động tìm kiếm\n• Sẵn sàng đầu tư thời gian\n\nĐó là 3 yếu tố quan trọng nhất! Keep going! 💪';
      }
      // Hỏi về AI
      else if (lowerMessage.includes('bạn là ai') || lowerMessage.includes('who are you') || lowerMessage.includes('ai bạn') || lowerMessage.includes('giới thiệu')) {
        aiResponse = '🤖 Xin chào! Tôi là AI Assistant của C++ Online Judge!\n\n🎯 Nhiệm vụ của tôi:\n• Phân tích trình độ học viên\n• Tạo lộ trình cá nhân hóa\n• Tư vấn chiến lược học tập\n• Hỗ trợ giải đáp thắc mắc\n• Động viên và khích lệ\n\nTôi được train với hàng ngàn patterns học tập thành công! Sẵn sàng giúp bạn chinh phục C++! 🚀';
      }
      // Mục tiêu
      else if (lowerMessage.includes('mục tiêu') || lowerMessage.includes('goal') || lowerMessage.includes('objective') || lowerMessage.includes('target')) {
        aiResponse = '🎯 Mục tiêu rõ ràng = Con đường rõ ràng!\n\n📋 Các mục tiêu phổ biến:\n1. Thi đấu lập trình (Competitive Programming)\n2. Phát triển sự nghiệp (Career)\n3. Học thuật (Academic)\n4. Xây dựng projects\n5. Nâng cao tư duy logic\n\nMục tiêu của BẠN là gì? Hãy cụ thể nhé!';
      }
      // Tốc độ học
      else if (lowerMessage.includes('nhanh') || lowerMessage.includes('chậm') || lowerMessage.includes('fast') || lowerMessage.includes('slow') || lowerMessage.includes('tốc độ')) {
        aiResponse = '🏃 Tốc độ học tùy thuộc vào bạn!\n\n⚡ Fast track (3-6 tháng):\n• 2-3 giờ/ngày\n• Tập trung cao\n• Nhiều bài tập\n\n🐢 Steady pace (6-12 tháng):\n• 1 giờ/ngày\n• Học vững chắc\n• Cân bằng cuộc sống\n\nQuan trọng là ĐÚNG > NHANH!\n\nBạn muốn học theo nhịp độ nào?';
      }
      // Game development
      else if (lowerMessage.includes('game') || lowerMessage.includes('trò chơi') || lowerMessage.includes('gaming')) {
        aiResponse = '🎮 Game Development với C++!\n\n🕹️ Kiến thức cần thiết:\n• OOP vững chắc\n• Graphics basics (OpenGL/DirectX)\n• Physics engine\n• Game loop\n• Design patterns\n• Performance optimization\n\nC++ được dùng trong: Unity (C#), Unreal Engine (C++), AAA games\n\nBạn muốn làm game 2D hay 3D?';
      }
      // Tài liệu
      else if (lowerMessage.includes('tài liệu') || lowerMessage.includes('sách') || lowerMessage.includes('book') || lowerMessage.includes('resource')) {
        aiResponse = '📚 Tài liệu học tập chất lượng:\n\n📖 Sách hay:\n• "C++ Primer" - Stanley Lippman\n• "Effective C++" - Scott Meyers\n• "The C++ Programming Language" - Bjarne Stroustrup\n\n🌐 Online resources:\n• CPlusPlus.com\n• GeeksforGeeks\n• HackerRank, LeetCode\n• Codeforces\n\nNhưng quan trọng nhất: PRACTICE! 💪';
      }
      // So sánh ngôn ngữ
      else if (lowerMessage.includes('python') || lowerMessage.includes('java') || lowerMessage.includes('javascript') || lowerMessage.includes('so sánh')) {
        aiResponse = '⚖️ So sánh C++ với ngôn ngữ khác:\n\n🚀 C++ ưu điểm:\n• Performance cực cao\n• Control bộ nhớ chi tiết\n• Phù hợp system programming\n• Game development\n\n🎯 C++ thách thức:\n• Cú pháp phức tạp hơn\n• Memory management thủ công\n• Compile time dài\n\nPython: Dễ học, chậm\nJava: Trung bình, OOP tốt\nC++: Khó học, NHANH NHẤT\n\nBạn đã học ngôn ngữ nào chưa?';
      }
      // Interview
      else if (lowerMessage.includes('phỏng vấn') || lowerMessage.includes('interview') || lowerMessage.includes('tuyển dụng')) {
        aiResponse = '💼 Chuẩn bị phỏng vấn C++?\n\n📋 Topics thường gặp:\n• OOP concepts (virtual, polymorphism)\n• STL (vector, map, set)\n• Memory (stack vs heap, memory leaks)\n• Pointers & References\n• Algorithms complexity\n• Design patterns\n• Coding problems (LeetCode style)\n\n🎯 Tips:\n• Giải thích thought process\n• Viết code sạch\n• Test edge cases\n• Time complexity analysis\n\nBạn đang chuẩn bị vị trí gì?';
      }
      // Testing
      else if (lowerMessage.includes('test') || lowerMessage.includes('kiểm tra') || lowerMessage.includes('unit test')) {
        aiResponse = '🧪 Testing trong C++:\n\n✅ Best practices:\n• Test edge cases (0, negative, max)\n• Test với sample inputs\n• Stress testing (random data)\n• Compare với brute force\n• Time limit testing\n\n🔍 Common edge cases:\n• Empty input\n• n = 1\n• All same elements\n• Maximum constraints\n• Negative numbers\n\nBạn đang test bài nào?';
      }
      // Code style
      else if (lowerMessage.includes('code style') || lowerMessage.includes('clean code') || lowerMessage.includes('best practice')) {
        aiResponse = '✨ Clean Code trong C++:\n\n📝 Nguyên tắc vàng:\n• Meaningful variable names\n• Functions ngắn, rõ ràng\n• Comments khi cần thiết\n• Consistent formatting\n• DRY (Don\'t Repeat Yourself)\n• KISS (Keep It Simple, Stupid)\n\n🎯 Ví dụ:\n❌ int a[100], n;\n✅ int studentScores[MAX_STUDENTS];\n✅ int numberOfStudents;\n\nCode dễ đọc = dễ maintain!';
      }
      // Complexity
      else if (lowerMessage.includes('complexity') || lowerMessage.includes('big o') || lowerMessage.includes('độ phức tạp') || lowerMessage.includes('o(n)')) {
        aiResponse = '📊 Time Complexity - rất quan trọng!\n\n⏰ Common complexities:\n• O(1) - Constant - Tốt nhất\n• O(log n) - Logarithmic - Rất tốt\n• O(n) - Linear - Tốt\n• O(n log n) - Linearithmic - Chấp nhận\n• O(n²) - Quadratic - Chậm\n• O(2^n) - Exponential - Rất chậm\n\n💡 Rule of thumb:\n• n ≤ 10: O(n!) OK\n• n ≤ 20: O(2^n) OK\n• n ≤ 500: O(n³) OK\n• n ≤ 5000: O(n²) OK\n• n ≤ 10^6: O(n log n) OK\n• n > 10^6: O(n) hoặc O(log n)\n\nBạn cần giải thích thêm không?';
      }
      // Default responses
      else if (lowerMessage.includes('giúp') || lowerMessage.includes('help')) {
        aiResponse = '🆘 Tôi sẵn sàng giúp bạn!\n\nBạn cần hỗ trợ về:\n• Chọn lộ trình học phù hợp?\n• Giải thích một khái niệm?\n• Chiến lược học tập?\n• Gợi ý bài tập?\n• Động viên tinh thần? 😊\n\nHãy nói cụ thể nhé!';
      }
      else {
        const defaultResponses = [
          'Thú vị đấy! Hãy kể thêm về điều đó. Bạn muốn tôi tập trung vào khía cạnh nào của C++?',
          'Cảm ơn bạn đã chia sẻ! Để tôi có thể tạo lộ trình tốt nhất, bạn có thể cho tôi biết thêm về mục tiêu học tập của bạn không?',
          'Tôi hiểu! Vậy bạn muốn học để làm gì? (thi đấu, đi làm, hay nâng cao kỹ năng giải quyết vấn đề?)',
          'Được rồi! Bạn có muốn tôi gợi ý một lộ trình cụ thể dựa trên thông tin này không? Hay bạn muốn chia sẻ thêm?',
          'Tuyệt! Để lộ trình chính xác hơn, bạn có thể cho tôi biết:\n• Bạn học C++ được bao lâu rồi?\n• Mục tiêu của bạn là gì?\n• Bạn có thể dành bao nhiêu thời gian mỗi ngày?'
        ];
        aiResponse = defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
      }

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'ai',
        content: aiResponse,
        timestamp: new Date(),
      }]);
      setIsTyping(false);
    }, 1500);
  };

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, newMessage]);
    setInputValue('');
    
    simulateAIResponse(inputValue);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handlePathClick = (path: LearningPathData) => {
    if (path.locked) return;
    // Navigate to path detail page
    if (onNavigateToPathDetail) {
      onNavigateToPathDetail(path);
    }
  };

  // Calculate completed problems for each path based on submissions
  const getPathCompletionStatus = (path: LearningPathData) => {
    const pathProblems = problems.filter(p => p.category === path.category);
    const completedProblems = submissions
      .filter(sub => 
        sub.userId === user?.id && 
        sub.status === 'accepted' &&
        pathProblems.some(p => p.id === sub.problemId)
      )
      .map(sub => sub.problemId);
    
    const uniqueCompleted = new Set(completedProblems).size;
    // A path is completed if all problems in that category are solved
    return {
      completed: pathProblems.length > 0 && uniqueCompleted === pathProblems.length,
      completedCount: uniqueCompleted,
      totalCount: pathProblems.length
    };
  };

  // Calculate stats
  const completedPathsCount = learningPaths.filter(path => {
    const status = getPathCompletionStatus(path);
    return status.completed;
  }).length;

  const inProgressPathsCount = learningPaths.filter(path => {
    const status = getPathCompletionStatus(path);
    return !path.locked && status.completedCount > 0 && !status.completed;
  }).length;

  if (!hasGeneratedPath) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white p-3 rounded-lg">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h2>Lộ trình học tập AI</h2>
            <p className="text-gray-600">Trò chuyện với AI để nhận lộ trình học cá nhân hóa</p>
          </div>
        </div>

        <Card className="h-[600px] flex flex-col">
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-500" />
              Trợ lý AI
            </CardTitle>
            <CardDescription>
              Chia sẻ với AI về trình độ và mục tiêu của bạn
            </CardDescription>
          </CardHeader>
          
          <CardContent className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-3 ${
                    message.role === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                  <p className={`text-xs mt-1 ${
                    message.role === 'user' ? 'text-indigo-200' : 'text-gray-500'
                  }`}>
                    {message.timestamp.toLocaleTimeString('vi-VN', { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </p>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-lg px-4 py-3">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </CardContent>

          <div className="border-t p-4">
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Nhập tin nhắn của bạn..."
                className="flex-1"
              />
              <Button 
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isTyping}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="bg-blue-500 text-white p-2 rounded-lg mt-1">
              <Brain className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <h3 className="mb-1">Mẹo để nhận lộ trình tốt nhất</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Hãy nói rõ về trình độ hiện tại của bạn</li>
                <li>• Chia sẻ mục tiêu học tập cụ thể</li>
                <li>• Cho biết thời gian bạn có thể dành để học mỗi ngày</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white p-3 rounded-lg">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h2>Lộ trình học tập của bạn</h2>
            <p className="text-gray-600">Được AI phân tích và đề xuất dựa trên nhu cầu của bạn</p>
          </div>
        </div>
        
        {/* AI Chat Sheet */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" className="gap-2">
              <MessageSquare className="w-4 h-4" />
              Chat với AI
            </Button>
          </SheetTrigger>
          <SheetContent className="w-full sm:max-w-lg">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-500" />
                Trợ lý AI
              </SheetTitle>
              <SheetDescription>
                Trao đổi với AI về lộ trình học tập của bạn
              </SheetDescription>
            </SheetHeader>
            
            <div className="flex flex-col h-[calc(100vh-140px)] mt-6">
              <div className="flex-1 overflow-y-auto space-y-4 pr-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg px-4 py-3 ${
                        message.role === 'user'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.content}</p>
                      <p className={`text-xs mt-1 ${
                        message.role === 'user' ? 'text-indigo-200' : 'text-gray-500'
                      }`}>
                        {message.timestamp.toLocaleTimeString('vi-VN', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 rounded-lg px-4 py-3">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              <div className="border-t pt-4 mt-4">
                <div className="flex gap-2">
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Nhập tin nhắn của bạn..."
                    className="flex-1"
                  />
                  <Button 
                    onClick={handleSendMessage}
                    disabled={!inputValue.trim() || isTyping}
                    className="bg-indigo-600 hover:bg-indigo-700"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Stats Overview */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Tổng lộ trình</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Target className="w-8 h-8 text-purple-500" />
              <div className="text-2xl">{learningPaths.length}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Đã hoàn thành</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-8 h-8 text-green-500" />
              <div className="text-2xl">{completedPathsCount}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Đang học</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-blue-500" />
              <div className="text-2xl">{inProgressPathsCount}</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm text-gray-600">Tổng bài tập</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <Award className="w-8 h-8 text-orange-500" />
              <div className="text-2xl">
                {learningPaths.reduce((sum, path) => sum + path.problemCount, 0)}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Learning Paths */}
      <Card>
        <CardHeader>
          <CardTitle>Lộ trình từ cơ bản đến nâng cao</CardTitle>
          <CardDescription>
            Nhấp vào từng lộ trình để xem và làm các bài tập
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {learningPaths.map((path, index) => {
              const completionStatus = getPathCompletionStatus(path);
              const isCompleted = completionStatus.completed;
              
              return (
                <div key={path.id}>
                  <button
                    onClick={() => handlePathClick(path)}
                    disabled={path.locked}
                    className={`w-full text-left p-5 rounded-lg border-2 transition-all ${
                      path.locked
                        ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                        : isCompleted
                        ? 'border-green-300 bg-green-50 hover:border-green-400 hover:shadow-md'
                        : 'border-indigo-200 bg-white hover:border-indigo-400 hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                              path.locked
                                ? 'bg-gray-300 text-gray-600'
                                : isCompleted
                                ? 'bg-green-500 text-white'
                                : 'bg-indigo-500 text-white'
                            }`}
                          >
                            {path.locked ? (
                              <Lock className="w-5 h-5" />
                            ) : isCompleted ? (
                              <CheckCircle2 className="w-5 h-5" />
                            ) : (
                              path.level
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3>{path.title}</h3>
                              {isCompleted && (
                                <Badge variant="secondary" className="bg-green-100 text-green-800">
                                  Hoàn thành
                                </Badge>
                              )}
                              {!isCompleted && !path.locked && index === 0 && (
                                <Badge className="bg-indigo-100 text-indigo-800">
                                  Bắt đầu ngay
                                </Badge>
                              )}
                              {path.locked && (
                                <Badge variant="outline" className="text-gray-600">
                                  Khóa
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{path.description}</p>
                          </div>
                        </div>

                        <div className="ml-13 space-y-2">
                          <div className="flex flex-wrap gap-2">
                            {path.topics.map((topic) => (
                              <Badge key={topic} variant="outline" className="text-xs">
                                {topic}
                              </Badge>
                            ))}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <BookOpen className="w-4 h-4" />
                              {completionStatus.completedCount}/{completionStatus.totalCount} bài tập
                            </span>
                            {!path.locked && !isCompleted && (
                              <span className="flex items-center gap-1 text-indigo-600">
                                Bắt đầu học
                                <ArrowRight className="w-4 h-4" />
                              </span>
                            )}
                            {isCompleted && (
                              <span className="flex items-center gap-1 text-green-600">
                                <CheckCircle2 className="w-4 h-4" />
                                Đã hoàn thành
                              </span>
                            )}
                            {path.locked && (
                              <span className="text-gray-500">
                                Hoàn thành lộ trình trước để mở khóa
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>

                  {index < learningPaths.length - 1 && (
                    <div className="flex justify-center py-2">
                      <div className="w-0.5 h-6 bg-gray-300" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Additional Recommendations */}
      <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            Gợi ý từ AI
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
              <div className="w-2 h-2 bg-purple-500 rounded-full mt-2" />
              <div>
                <p className="mb-1">
                  Hãy bắt đầu với <span className="text-purple-700">Cơ bản C++</span> để xây dựng nền tảng vững chắc
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
              <div className="w-2 h-2 bg-purple-500 rounded-full mt-2" />
              <div>
                <p className="mb-1">
                  Dành ít nhất <span className="text-purple-700">30 phút mỗi ngày</span> để luyện tập các bài tập
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-white rounded-lg">
              <div className="w-2 h-2 bg-purple-500 rounded-full mt-2" />
              <div>
                <p className="mb-1">
                  Không nên bỏ qua các bài tập khó, hãy cố gắng giải quyết và học hỏi từ lời giải
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}