import { useEffect, useMemo, useState } from 'react';
import './App.css';

function pickRandom(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return '';
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function App() {
  const [menusByCategory, setMenusByCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedCategory, setSelectedCategory] = useState('랜덤');
  const [menu, setMenu] = useState('');

  // ✅ 데모: public/foods.json을 fetch로 로딩
  useEffect(() => {
    let alive = true;

    async function load() {
      try {
        setLoading(true);
        setError('');

        const res = await fetch('/foods.json');
        if (!res.ok) throw new Error(`foods.json 로드 실패: ${res.status}`);

        const data = await res.json();
        if (!alive) return;

        setMenusByCategory(data);

        // 최초 표시: 전체에서 랜덤 1개
        const all = Object.values(data).flat();
        setMenu(pickRandom(all));
      } catch (e) {
        if (!alive) return;
        setError(e?.message ?? '알 수 없는 오류');
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    }

    load();
    return () => {
      alive = false;
    };
  }, []);

  // 탭 목록(서버 키 + 랜덤)
  const categories = useMemo(() => {
    if (!menusByCategory) return ['한식', '중식', '양식', '랜덤'];
    return [...Object.keys(menusByCategory), '랜덤'];
  }, [menusByCategory]);

  // 현재 카테고리의 뽑기 풀(pool)
  const pool = useMemo(() => {
    if (!menusByCategory) return [];
    if (selectedCategory === '랜덤')
      return Object.values(menusByCategory).flat();
    return menusByCategory[selectedCategory] ?? [];
  }, [menusByCategory, selectedCategory]);

  // 카테고리 선택 시 즉시 하나 뽑아 표시
  const chooseCategory = (cat) => {
    setSelectedCategory(cat);
    if (!menusByCategory) return;

    const nextPool =
      cat === '랜덤'
        ? Object.values(menusByCategory).flat()
        : menusByCategory[cat] ?? [];

    setMenu(pickRandom(nextPool));
  };

  // 다시 뽑기
  const reroll = () => setMenu(pickRandom(pool));

  return (
    <div className="page">
      <header className="title">오늘 뭐 먹지?</header>

      <main className="center">
        <nav className="tabs" aria-label="음식 카테고리">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`tab ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => chooseCategory(cat)}
              disabled={loading || !!error}
            >
              {cat}
            </button>
          ))}
        </nav>

        <div className="result" aria-live="polite">
          {loading && '데이터 불러오는 중...'}
          {!loading && error && `에러: ${error}`}
          {!loading && !error && (menu || '—')}
        </div>

        {/* 이미지처럼 회색 박스 버튼 (텍스트 없이) */}
        <button
          type="button"
          className="reroll"
          onClick={reroll}
          disabled={loading || !!error || pool.length === 0}
          aria-label="다시 뽑기"
          title="다시 뽑기"
        />
      </main>
    </div>
  );
}
