document.addEventListener("DOMContentLoaded", () => {
  // 1. KPI 숫자 카운트업 애니메이션
  const kpiCards = document.querySelectorAll(".kpi-card");
  kpiCards.forEach((card) => {
    const target = parseFloat(card.dataset.target);
    const numEl = card.querySelector(".count-num");
    if (!numEl || Number.isNaN(target)) return;

    const duration = 850;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      numEl.textContent = (target * eased).toFixed(1);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        numEl.textContent = target.toFixed(1);
      }
    };
    requestAnimationFrame(tick);

    const jumpTarget = card.dataset.jump;
    if (jumpTarget) {
      const goToTarget = () => {
        const el = document.querySelector(jumpTarget);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      };
      card.addEventListener("click", goToTarget);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          goToTarget();
        }
      });
    }
  });

  // 1-2. 스크롤 스파이 (현재 섹션 상단 메뉴 하이라이트)
  const navLinks = document.querySelectorAll(".nav-links a[href^='#']");
  const sections = Array.from(navLinks)
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((a) => {
              a.classList.toggle("active", a.getAttribute("href") === id);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((sec) => spy.observe(sec));
  }

  // 2. 모션그래픽 비디오 플레이어 인터랙션
  const video = document.getElementById("trendVideo");
  const speedBtns = document.querySelectorAll(".speed-btn");
  const togglePlayBtn = document.getElementById("togglePlayBtn");
  const restartVideoBtn = document.getElementById("restartVideoBtn");
  const heroPlayTrigger = document.getElementById("heroPlayTrigger");
  const jumpToVideoBtn = document.getElementById("jumpToVideoBtn");

  const scrollAndPlayVideo = () => {
    const videoSection = document.getElementById("video");
    if (videoSection) {
      videoSection.scrollIntoView({ behavior: "smooth" });
    }
    if (video) {
      video.play().catch(() => {
        // 자동 재생 정책으로 차단될 경우 컨트롤로 직접 재생 가능
      });
    }
  };

  if (heroPlayTrigger) {
    heroPlayTrigger.addEventListener("click", scrollAndPlayVideo);
  }
  if (jumpToVideoBtn) {
    jumpToVideoBtn.addEventListener("click", (e) => {
      e.preventDefault();
      scrollAndPlayVideo();
    });
  }

  speedBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const rate = parseFloat(btn.dataset.speed);
      if (video && !Number.isNaN(rate)) {
        video.playbackRate = rate;
      }
      speedBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  if (togglePlayBtn && video) {
    togglePlayBtn.addEventListener("click", () => {
      if (video.paused) {
        video.play();
      } else {
        video.pause();
      }
    });
  }

  if (restartVideoBtn && video) {
    restartVideoBtn.addEventListener("click", () => {
      video.currentTime = 0;
      video.play();
    });
  }

  // 3. OTT 플랫폼 TOP 5 데이터 및 인터랙션
  const ottPlatforms = [
    {
      rank: "1위",
      name: "유튜브",
      rate: 88.8,
      diff: 3.4,
      diffLabel: "+3.4%p",
      sub: "2025년 85.4%",
      dotClass: "coral",
      colorClass: "coral",
      insight: "전체 응답자 10명 중 약 9명(88.8%)이 이용하며 전년(85.4%) 대비 3.4%p 상승한 압도적 1위 플랫폼입니다."
    },
    {
      rank: "2위",
      name: "넷플릭스",
      rate: 51.3,
      diff: 3.7,
      diffLabel: "+3.7%p",
      sub: "유료 구독 1위",
      dotClass: "yellow",
      colorClass: "coral",
      insight: "국민 과반(51.3%)이 이용하며 유료 구독형 OTT 1위를 기록했습니다. 전년 대비 +3.7%p 성장했습니다."
    },
    {
      rank: "3위",
      name: "쿠팡플레이",
      rate: 15.2,
      diff: -3.7,
      diffLabel: "-3.7%p",
      sub: "2025년 18.9%",
      dotClass: "sage",
      colorClass: "sage",
      insight: "이용률 15.2%로 3위를 유지했으나 2025년(18.9%) 대비 -3.7%p 하락했습니다."
    },
    {
      rank: "4위",
      name: "티빙",
      rate: 13.6,
      diff: 0.5,
      diffLabel: "+0.5%p",
      sub: "2025년 13.1%",
      dotClass: "coral",
      colorClass: "coral",
      insight: "13.6%의 이용률로 전년(13.1%) 대비 +0.5%p 완만한 상승세를 보였습니다."
    },
    {
      rank: "5위",
      name: "디즈니+",
      rate: 8.3,
      diff: 0.0,
      diffLabel: "0.0%p",
      sub: "전년과 동일",
      dotClass: "sage",
      colorClass: "sage",
      insight: "8.3%의 이용률을 기록하며 전년과 동일한 수준(0.0%p)을 유지했습니다."
    }
  ];

  let currentOttMode = "rate";
  let selectedOttIndex = 0;

  const ottGrid = document.getElementById("ottCardsGrid");
  const ottDetailBanner = document.getElementById("ottDetailBanner");
  const segBtns = document.querySelectorAll(".seg-btn");

  const renderOttCards = () => {
    if (!ottGrid || !ottDetailBanner) return;
    ottGrid.innerHTML = ottPlatforms
      .map((item, idx) => {
        const mainDisplay =
          currentOttMode === "rate" ? `${item.rate.toFixed(1)}%` : item.diffLabel;
        const secondaryPill =
          currentOttMode === "rate" ? item.diffLabel : `2026년 ${item.rate.toFixed(1)}%`;
        const activeClass = idx === selectedOttIndex ? "active" : "";
        return `
          <button type="button" class="ott-card ${activeClass}" data-ott-idx="${idx}">
            <div class="ott-rank-dot ${item.dotClass}">${item.rank}</div>
            <div class="ott-name">${item.name}</div>
            <div class="ott-main-num" style="color: var(--${item.colorClass});">${mainDisplay}</div>
            <div class="ott-diff-pill">${secondaryPill}</div>
            <div class="ott-sub">${item.sub}</div>
          </button>
        `;
      })
      .join("");

    const selected = ottPlatforms[selectedOttIndex];
    ottDetailBanner.innerHTML = `
      <div>
        <strong>${selected.rank} ${selected.name} (${selected.rate.toFixed(1)}%, ${selected.diffLabel})</strong>
        <p style="margin-top:4px; font-size:0.92rem; opacity:0.92;">${selected.insight}</p>
      </div>
      <span class="pill-badge pill-yellow" style="margin-bottom:0;">1인당 평균 2.1개 이용</span>
    `;

    ottGrid.querySelectorAll(".ott-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedOttIndex = parseInt(btn.dataset.ottIdx, 10);
        renderOttCards();
      });
    });
  };

  segBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentOttMode = btn.dataset.ottMode;
      segBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      renderOttCards();
    });
  });

  renderOttCards();

  // 4. 시청 행태 세부 탭 (시간 / 기기 / 장소)
  const habitData = {
    time: [
      { label: "주중 일평균 시청", value: "102분", note: "평일 하루 약 1시간 42분 시청" },
      { label: "주말 일평균 시청", value: "132분 (+4분)", note: "주중보다 30분 더 길게 몰입 시청" }
    ],
    device: [
      { label: "스마트폰", value: "91.8%", note: "언제 어디서나 가장 많이 쓰는 주력 기기" },
      { label: "TV 대형화면", value: "37.1% (+5.6%p)", note: "거실 대화면 시청 비중이 크게 증가" }
    ],
    place: [
      { label: "집", value: "96.3%", note: "대다수 이용자가 가정 내 여가 시간에 소비" },
      { label: "교통수단", value: "36.0%", note: "출퇴근·이동 중 틈새 시청 정착" }
    ]
  };

  const habitsContent = document.getElementById("habitsContent");
  const habitTabs = document.querySelectorAll(".habit-tab");

  const renderHabits = (key) => {
    if (!habitsContent) return;
    const rows = habitData[key] || [];
    habitsContent.innerHTML = rows
      .map(
        (r) => `
        <div class="habit-stat-box">
          <span>${r.label}</span>
          <strong>${r.value}</strong>
          <p style="font-size:0.85rem; color:var(--text-muted); margin-top:4px;">${r.note}</p>
        </div>
      `
      )
      .join("");
  };

  habitTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      habitTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderHabits(tab.dataset.habit);
    });
  });
  renderHabits("time");

  // 5. 유료 구독 지출 시뮬레이터 + 절감 전략 토글 + 실시간 막대 그래프
  const spendSlider = document.getElementById("spendSlider");
  const simAmountText = document.getElementById("simAmountText");
  const simFeedback = document.getElementById("simFeedback");
  const mySpendVal = document.getElementById("mySpendVal");
  const mySpendBar = document.getElementById("mySpendBar");
  const strategyToggles = document.querySelectorAll(".strategy-toggle");

  const calculateAndRenderSpend = () => {
    if (!spendSlider || !simAmountText || !simFeedback) return;
    const baseVal = parseInt(spendSlider.value, 10);

    let discountRate = 0;
    const activeNames = [];
    strategyToggles.forEach((btn) => {
      if (btn.classList.contains("active")) {
        discountRate += parseFloat(btn.dataset.saving || "0");
        const title = btn.querySelector("strong")?.textContent;
        if (title) activeNames.push(title);
      }
    });
    discountRate = Math.min(discountRate, 0.65);

    const projected = Math.round(baseVal * (1 - discountRate));
    simAmountText.textContent = `${baseVal.toLocaleString("ko-KR")}원`;

    if (mySpendVal && mySpendBar) {
      mySpendVal.textContent = `${projected.toLocaleString("ko-KR")}원`;
      const pct = Math.min(Math.max((projected / 13719) * 100, 6), 100);
      mySpendBar.style.height = `${pct.toFixed(0)}%`;
    }

    const optimal = 7442;
    const avg = 10452;
    const maxWtp = 13719;
    const appliedNote = activeNames.length
      ? ` (${activeNames.join(" + ")} 적용 시 예상 <strong>${projected.toLocaleString("ko-KR")}원</strong>)`
      : "";

    if (projected <= optimal) {
      simFeedback.innerHTML = `1개당 적정 구독료(<strong>7,442원</strong>) 이하입니다!${appliedNote} 매우 알뜰하게 소비 중입니다.`;
    } else if (projected <= avg) {
      simFeedback.innerHTML = `월평균 실제 지출(<strong>10,452원</strong>)보다 <strong>${(avg - projected).toLocaleString("ko-KR")}원</strong> 절약 중입니다.${appliedNote}`;
    } else if (projected <= maxWtp) {
      simFeedback.innerHTML = `월평균 지출(10,452원)보다 <strong>${(projected - avg).toLocaleString("ko-KR")}원</strong> 높습니다.${appliedNote} 위 전략 카드를 눌러 절감 효과를 확인해 보세요.`;
    } else {
      simFeedback.innerHTML = `최대 지불의사(<strong>13,719원</strong>)를 초과했습니다!${appliedNote} 위 절감 전략 카드를 클릭해 예상 지출을 낮춰보세요.`;
    }
  };

  if (spendSlider) {
    calculateAndRenderSpend();
    spendSlider.addEventListener("input", calculateAndRenderSpend);
  }

  strategyToggles.forEach((btn) => {
    btn.addEventListener("click", () => {
      const isActive = btn.classList.toggle("active");
      btn.setAttribute("aria-pressed", String(isActive));
      calculateAndRenderSpend();
    });
  });

  // 5-2. 숏폼 도넛 차트 & TOP 3 인터랙션
  const shortformDonut = document.getElementById("shortformDonut");
  const donutPctText = document.getElementById("donutPctText");
  const donutLabelText = document.getElementById("donutLabelText");
  const reasonPills = document.querySelectorAll(".reason-pill");
  const circumference = 2 * Math.PI * 76; // ~477.52

  reasonPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const pct = parseFloat(pill.dataset.pct || "71.9");
      const label = pill.dataset.label || "거의 매일 시청";
      reasonPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      if (shortformDonut) {
        shortformDonut.style.strokeDashoffset = String(circumference * (1 - pct / 100));
      }
      if (donutPctText) donutPctText.textContent = `${pct.toFixed(1)}%`;
      if (donutLabelText) donutLabelText.textContent = label;
    });
  });

  const rankCards = document.querySelectorAll(".rank-card[data-sf-name]");
  const shortformInsight = document.getElementById("shortformInsight");
  rankCards.forEach((card) => {
    const selectCard = () => {
      rankCards.forEach((c) => c.classList.remove("active"));
      card.classList.add("active");
      if (shortformInsight) {
        shortformInsight.innerHTML = `<strong>${card.dataset.sfName}:</strong> ${card.dataset.sfDesc}`;
      }
    };
    card.addEventListener("click", selectCard);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectCard();
      }
    });
  });

  // 6. 세대별 맞춤 전략 탭
  const genStrategies = {
    "20s": {
      title: "20대 (대학생·사회초년생): AI · 원작 IP 창작과 숏드라마 선도",
      desc: "저연령층일수록 AI 제작 숏폼(전체 인지 74.5%)에 대한 수용도가 높고, 숏드라마 이용률(24.6%)이 전 세대 중 가장 높습니다. 만화·웹툰(44.3%)과 애니메이션(36.4%) 등 원작 IP 연계 소비를 숏폼 창작·큐레이션으로 확장하기 좋은 세대입니다.",
      tags: ["AI 숏폼 높은 인지율", "숏드라마 이용률 24.6%", "원작 IP 연계 소비 44.3%", "숏폼 플랫폼 무료 시청 90.9%"]
    },
    "3040s": {
      title: "30·40대 (직장인): 계정 공유 · 광고 요금제 기반의 합리적 구독 전략",
      desc: "유료 구독(56.8%)과 이동 중 시청(교통수단 36.0%)이 활발한 세대입니다. 월평균 지출(10,452원)이 적정 구독료(7,442원)보다 3,010원 높은 만큼, 계정 공유(60.2%)·제휴할인(54.9%)·광고 요금제(35.9%)를 적극 활용해 지출 효율을 높이는 것이 핵심입니다.",
      tags: ["30대 숏드라마 24.0%", "계정 공유 60.2%", "제휴·할인 54.9%", "광고 요금제 유지의향 87.5%"]
    },
    "5060s": {
      title: "50·60대+ (시니어): TV 대형화면 시청 확대 & 정보형 숏폼 활용",
      desc: "스마트폰(91.8%) 중심 환경 속에서도 TV 대형화면 시청 비중이 37.1%(+5.6%p)로 빠르게 증가하고 있습니다. 거실의 큰 화면으로 OTT를 즐기면서, 짧아서 부담 없는(72.2%) 정보형 숏폼과 유튜브 쇼츠(93.7%)를 일상 정보 습득 채널로 활용하기 좋습니다.",
      tags: ["TV 대형화면 37.1% (+5.6%p)", "정보형 숏폼 소비", "유튜브 쇼츠 93.7%", "주말 일평균 132분 시청"]
    }
  };

  const genTabs = document.querySelectorAll(".gen-tab");
  const genContent = document.getElementById("genContent");

  const renderGeneration = (key) => {
    if (!genContent) return;
    const data = genStrategies[key];
    if (!data) return;
    genContent.innerHTML = `
      <h4>${data.title}</h4>
      <p>${data.desc}</p>
      <div class="gen-tags">
        ${data.tags.map((t) => `<span class="gen-tag">${t}</span>`).join("")}
      </div>
    `;
  };

  genTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      genTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderGeneration(tab.dataset.gen);
    });
  });

  renderGeneration("20s");
});
