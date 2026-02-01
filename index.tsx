import React, { useState, useCallback, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import { ChevronRight, Heart, Home, Share2, Check, MapPin, Camera, RefreshCw, Download, ImageIcon } from 'lucide-react';
import * as htmlToImage from 'html-to-image';

// --- [수정가능] 후원 및 연락처 정보 ---
const DONATION_LINK = "https://www.ihappynanum.com/Nanum/B/KV58E5SU28";
const CONTACT_INFO = {
  name: "사회적협동조합 공존",
  address: "3층 22호",
  phone: "032-710-3650",
  homepage: "http://www.kongjon.or.kr/",
  taxInfo: "http://www.kongjon.or.kr/4_1.php"
};

// --- [수정가능] 카드뉴스 내용 ---
const CARD_CONTENTS = [
  {
    id: 1,
    title: "우리의 평범한 일상이\n특별한 기적이 됩니다",
    subtitle: "새로운 한 해, 공존과 함께해주셔서 감사합니다.",
    body: "지난 한 해의 격동을 뒤로하고,\n여러분의 건강과 행복을 진심으로 기원합니다.",
    image: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=800",
    keyword: "#평범한일상"
  },
  {
    id: 2,
    title: "설립 5년, 그동안 쌓아온\n소중한 일상의 경험들",
    subtitle: "발달장애인들이 비장애인의 삶 속에서 함께 공존하는 삶을 준비할 수 있도록, 다양한 프로그램을 통해 일상을 축적해왔습니다.",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=800",
    keyword: "#5년의기록"
  },
  {
    id: 3,
    title: "형제 자매의 힘겨운 돌봄,\n이제 우리가 나설 때입니다",
    subtitle: "보호자의 고령화와 부재로 인해 남겨진 가족들의 어깨가 무거워지고 있습니다. 독립적인 삶을 위한 공동주택(그룹홈) 운영이 시급합니다.",
    image: "https://images.unsplash.com/photo-1594608661623-aa0bd3a67d28?q=80&w=800",
    keyword: "#가족의어깨"
  },
  {
    id: 4,
    title: "공존의 울타리가\n되어주시겠어요?",
    subtitle: "공존이 멈추지 않고 운영되기 위해서는 여러분의 정기적인 따듯한 손길이 필요합니다. 작은 나눔이 모여 커다란 울타리가 됩니다.",
    buttonKeyword: "월 1~2만원의 기적",
    image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?q=80&w=800",
    keyword: "#따뜻한손길"
  },
  {
    id: 5,
    title: "지금, 당신의 사랑을\n전달해주세요",
    subtitle: "매달 커피 몇 잔의 금액으로 발달장애인의 내일을 바꿀 수 있습니다. 연말정산 시 세제 혜택도 함께 누리세요.",
    ctaText: "우리의 울타리 되어주기",
    showLinks: true,
    image: "https://images.unsplash.com/photo-1469571486420-218b2757f727?q=80&w=800",
    keyword: "#사랑의실천"
  }
];

const App = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [userImages, setUserImages] = useState<Record<number, string>>({});
  const [isEditMode, setIsEditMode] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setIsEditMode(params.get('edit') === 'true');
    const saved = localStorage.getItem('gongjon_photos_v2');
    if (saved) setUserImages(JSON.parse(saved));
  }, []);

  const handleContainerClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button, a, label') || isCapturing) return;
    if (e.clientX > window.innerWidth / 2) {
      if (currentIndex < CARD_CONTENTS.length - 1) setCurrentIndex(prev => prev + 1);
    } else {
      if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, id: number) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newImages = { ...userImages, [id]: reader.result as string };
        setUserImages(newImages);
        localStorage.setItem('gongjon_photos_v2', JSON.stringify(newImages));
      };
      reader.readAsDataURL(file);
    }
  };

  const captureCard = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!cardRef.current) return;
    setIsCapturing(true);
    await new Promise(r => setTimeout(r, 600));
    try {
      const dataUrl = await htmlToImage.toPng(cardRef.current, { pixelRatio: 3, backgroundColor: '#ffffff' });
      const link = document.createElement('a');
      link.download = `공존_카드뉴스_${currentIndex + 1}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setIsCapturing(false);
    }
  };

  const currentCard = CARD_CONTENTS[currentIndex];
  const displayImage = userImages[currentCard.id] || currentCard.image;

  return (
    <div className={`flex justify-center items-center min-h-screen bg-slate-200 p-0 sm:p-6 ${isCapturing ? 'is-capturing' : ''}`}>
      <div ref={cardRef} onClick={handleContainerClick} className="relative w-full max-w-[440px] h-screen sm:h-[820px] bg-white shadow-2xl overflow-hidden cursor-pointer sm:rounded-[48px] flex flex-col">
        
        {/* 상단 이미지 영역 */}
        <div className="relative h-[48%] w-full overflow-hidden bg-slate-100">
          <img src={displayImage} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700" />
          <div className="absolute inset-0 bg-black/5" />
          
          <div className="absolute top-10 left-8 right-8 z-30 flex justify-between items-start">
             <div className="bg-white/90 backdrop-blur px-5 py-2 rounded-2xl border border-white/50 shadow-lg">
                <span className="text-slate-900 text-[13px] font-black">{CONTACT_INFO.name}</span>
             </div>
             {isEditMode && !isCapturing && (
               <div className="flex flex-col gap-2 capture-hidden">
                 <label className="bg-blue-600 text-white px-4 py-2 rounded-xl text-[12px] font-bold shadow-xl cursor-pointer flex items-center gap-2">
                   <Camera size={14}/> 사진 변경
                   <input type="file" accept="image/*" className="hidden" onChange={(e)=>handleImageUpload(e, currentCard.id)} />
                 </label>
                 <button onClick={captureCard} className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-[12px] font-bold shadow-xl flex items-center gap-2">
                   <Download size={14}/> 이미지 저장
                 </button>
               </div>
             )}
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white via-white/40 to-transparent z-10" />
        </div>

        {/* 하단 텍스트 영역 */}
        <div className="relative flex-1 bg-white px-9 pt-8 pb-14 flex flex-col z-20">
          <div className="absolute -top-4 left-0 right-0 flex gap-2.5 px-9">
            {CARD_CONTENTS.map((_, idx) => (
              <div key={idx} className={`h-1.5 flex-1 rounded-full ${idx === currentIndex ? 'bg-blue-600' : 'bg-slate-100'}`} />
            ))}
          </div>
          <div className="mb-5"><span className="px-4 py-1.5 bg-blue-50 text-blue-700 text-[13px] font-black rounded-xl">{currentCard.keyword}</span></div>
          <h1 className="text-[26px] font-black leading-[1.35] mb-5 text-slate-900 whitespace-pre-line tracking-tight">{currentCard.title}</h1>
          <p className="text-[17px] font-medium text-slate-600 leading-[1.7] mb-8">{currentCard.subtitle}</p>
          {currentCard.body && <p className="text-[15px] text-slate-400 font-medium leading-[1.7] whitespace-pre-line">{currentCard.body}</p>}

          <div className="mt-auto">
            {currentCard.buttonKeyword && (
              <a href={DONATION_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex items-center px-6 py-4 bg-yellow-400 text-slate-900 font-black text-[15px] rounded-2xl shadow-xl shadow-yellow-100 mb-4">
                <Heart size={18} className="mr-2 fill-current"/> {currentCard.buttonKeyword}
              </a>
            )}
            {currentCard.showLinks && (
              <div className="space-y-4">
                <a href={DONATION_LINK} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center w-full py-5 bg-rose-500 text-white font-black text-[20px] rounded-3xl shadow-xl"><Heart size={24} className="mr-2 fill-white"/> {currentCard.ctaText}</a>
                <div className="grid grid-cols-2 gap-4 capture-hidden">
                  <button onClick={(e)=>{e.stopPropagation(); navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(()=>setCopied(false), 2000)}} className="py-4 bg-white text-blue-600 text-[15px] font-black rounded-2xl border-2 border-blue-100">{copied ? "복사완료" : "링크공유"}</button>
                  <a href={CONTACT_INFO.homepage} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center py-4 bg-slate-50 text-slate-700 text-[15px] font-black rounded-2xl border-2 border-slate-100">홈페이지</a>
                </div>
                <div className="flex flex-col items-center gap-6 mt-8 pt-8 border-t border-slate-100">
                  <a href={CONTACT_INFO.taxInfo} target="_blank" rel="noopener noreferrer" className="text-[14px] text-slate-800 font-black border-b-2 border-slate-300">세제 혜택 안내 보기</a>
                  <div className="text-center text-slate-400 text-[11px]">
                    <p>{CONTACT_INFO.name} | {CONTACT_INFO.address}</p>
                    <p className="mt-1">Tel: {CONTACT_INFO.phone}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        {isCapturing && <div className="absolute inset-0 bg-white/90 z-[100] flex items-center justify-center font-bold text-blue-600">이미지 저장 중...</div>}
      </div>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(<App />);