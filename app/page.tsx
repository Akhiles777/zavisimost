const relapseTimeline = [
  {
    title: "Триггер",
    text: "Одиночество, усталость, скука, стресс, телефон в руке, поздний вечер.",
  },
  {
    title: "Оправдательная мысль",
    text: "«Один раз ничего не изменит», «я контролирую», «сегодня тяжелый день».",
  },
  {
    title: "Эйфорическая память",
    text: "Мозг показывает только короткий «кайф», скрывая стыд и упадок после.",
  },
  {
    title: "Туннель",
    text: "Внимание сужается, последствия стираются, решение становится импульсивным.",
  },
  {
    title: "Срыв и откат",
    text: "Потеря энергии, уважения к себе, тревога и новый круг самокритики.",
  },
];

const cravingScale = [
  {
    level: "0",
    state: "Почва риска",
    action: "Проверить HALT, режим, загрузить день полезными делами.",
  },
  {
    level: "1",
    state: "Первые мысли",
    action: "Сразу назвать это тягой и переключиться на действие.",
  },
  {
    level: "2",
    state: "Эмоциональный разгон",
    action: "Вспомнить «дно», прописать последствия, выйти из изоляции.",
  },
  {
    level: "3",
    state: "Внутренний торг",
    action: "Проговор вслух, звонок/сообщение поддержке, физический разрыв цепочки.",
  },
  {
    level: "4",
    state: "Телесное влечение",
    action: "Холодная вода, нагрузка, убрать телефон, смена места немедленно.",
  },
  {
    level: "5",
    state: "Срыв",
    action: "Остановить ущерб, покаяться, сделать честный анализ и вернуться в план.",
  },
];

const urgeProtocol = [
  "Стоп. Это волна, а не приказ.",
  "Таймер на 90 секунд: вдох 4, пауза 4, выдох 6.",
  "Скажи: «Аузу билляхи мин аш-шайтанир-раджим» и «АстафируЛлах».",
  "Встань, умой лицо холодной водой, выйди из комнаты.",
  "20 приседаний + 15 отжиманий или быстрая прогулка.",
  "Прочитай несколько аятов/Аят аль-Курси, сделай дуа.",
  "Открой «карточку трезвости»: почему ты бросаешь и что потеряешь при срыве.",
];

const topTools = [
  {
    title: "HALT",
    trigger: "когда тяга «без причины»",
    action:
      "Проверь: голод, злость, одиночество, усталость. Сначала лечи состояние, потом оценивай тягу.",
  },
  {
    title: "Правило 90 секунд",
    trigger: "первые секунды импульса",
    action:
      "Замри, не развивай мысль, пережди волну. Импульс падает, если его не кормить.",
  },
  {
    title: "Физический разрыв",
    trigger: "когда тело уже «разогрелось»",
    action:
      "Встань, выйди, холодная вода, короткая нагрузка. Энергия уходит в движение, а не в срыв.",
  },
  {
    title: "Разоблачение",
    trigger: "когда ум оправдывает",
    action:
      "Спроси: что будет через 10 минут, 24 часа, 30 дней. Верни в кадр реальные последствия.",
  },
  {
    title: "Проговор вслух",
    trigger: "уровень 3+",
    action:
      "Озвучь весь сценарий срыва до сожаления. Иллюзия «приятного момента» рушится.",
  },
  {
    title: "Религиозный якорь",
    trigger: "одиночество + тяга",
    action:
      "Омовение, 2 раката, дуа о защите. Переводи импульс в поклонение.",
  },
  {
    title: "Границы техники",
    trigger: "ежедневно",
    action:
      "Телефон вне спальни, без триггерных каналов, без «листания» в кровати и в ванной.",
  },
  {
    title: "Дневник трезвости",
    trigger: "утро и вечер",
    action:
      "Фиксируй триггеры, победы, состояние, выводы. Без письма мозг быстро забывает уроки.",
  },
];

const resistancePatterns = [
  {
    trap: "«Сейчас не до этого»",
    counter: "Чистота ставится в календарь как приоритет, а не как «если останется время».",
  },
  {
    trap: "«Я контролирую, могу иногда»",
    counter: "Честность: если это был контроль, не было бы повторяющихся срывов.",
  },
  {
    trap: "«Ничего страшного»",
    counter: "Открыть список последствий и прочитать его вслух полностью.",
  },
  {
    trap: "Тихое избегание заданий",
    counter: "Минимум дисциплины каждый день: даже 10 минут лучше нуля.",
  },
];

const safetyBoundaries = [
  "Не смотреть «первый ролик» и не тестировать себя на прочность.",
  "Не хранить и не сохранять ничего триггерного «на потом».",
  "Не оставаться одному с телефоном ночью в постели.",
  "Не заходить в ленту без цели: обходная тяга самая коварная.",
  "Не обсуждать запретное «в шутку», не романтизировать прошлые срывы.",
  "Вечером заранее готовить сценарий: сон, чтение, план на утро.",
];

const dignityPlan = [
  "Разорвать связку «ошибка = я ничтожество». Ошибка - это действие, не твоя сущность.",
  "Каждый день записывать: 3 достойных поступка, 1 шаг дисциплины, 3 благодарности Аллаху.",
  "После падения - тауба, анализ, коррекция плана. Без отчаяния и самоуничтожения.",
  "Радоваться этапам: 7, 14, 30 дней чистоты. Малые победы строят большую устойчивость.",
];

const weeklyPractice = [
  "Описать свое «дно» честно: где ты понял, что теряешь контроль.",
  "Разобрать последний срыв по этапам: триггер → мысль → действие → цена.",
  "Сделать таблицу «что разрушает / что строит» и перечитывать при тяге.",
  "Собрать личный набор «Если → То» для опасных часов.",
  "Выбрать 5 техник, которые реально применяешь, а не просто знаешь.",
];

const dailyChecklist = [
  "Намаз вовремя + короткое дуа после каждой молитвы.",
  "Коран ежедневно (пусть даже мало, но стабильно).",
  "Физическая активность: минимум 20-30 минут.",
  "Режим сна: не уходить в ночь с телефоном.",
  "Проверка HALT днем и вечером.",
  "Один полезный шаг в учебе/работе/развитии каждый день.",
];

const relapseRecovery = [
  "Остановиться сразу и убрать продолжение срыва.",
  "Сделать тауба без саморазрушения и без оправданий.",
  "Зафиксировать причину: где и когда потерял контроль.",
  "Усилить границы на 72 часа: режим, меньше изоляции, больше структуры.",
  "Вернуться в практику в тот же день, не ждать «понедельника».",
];

export default function Home() {
  return (
    <div className="site-shell min-h-screen">
      <div className="ambient ambient-left" />
      <div className="ambient ambient-right" />
      <div className="floating-particles" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, index) => (
          <span
            key={`particle-${index}`}
            className={`particle particle-${index + 1}`}
          />
        ))}
      </div>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-8 md:px-10 md:py-12">
        <header className="panel hero-panel hero-glint animate-rise">
          <p className="text-xs uppercase tracking-[0.28em] text-zinc-400">
            Личная система трезвости и дисциплины
          </p>
          <h1 className="mt-4 font-[family-name:var(--font-heading)] text-3xl leading-tight text-zinc-100 md:text-5xl">
            Пора меняться: я выбираю чистоту, силу и Рай
          </h1>
          <p className="mt-5 max-w-4xl text-sm leading-7 text-zinc-300 md:text-base">
            С именем Аллаха я начинаю этот путь. Я отказываюсь от греха ради
            Аллаха и каждый день строю новую систему: меньше импульса, больше
            осознанности, ответственности и действия.
          </p>
          <div className="mt-7 flex flex-wrap gap-3 text-xs md:text-sm">
            <a href="#map" className="link-chip">
              Карта срыва
            </a>
            <a href="#protocol" className="link-chip">
              Экстренный протокол
            </a>
            <a href="#tools" className="link-chip">
              Инструменты
            </a>
            <a href="#boundaries" className="link-chip">
              Границы
            </a>
            <a href="#videos" className="link-chip">
              Напоминание Ад/Рай
            </a>
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            <article className="oath-card">
              <h2 className="oath-title">Опора намерения</h2>
              <p>
                «Я не называю себя ничтожеством. Я раб Аллаха, который борется.
                Даже если оступлюсь, я каюсь и продолжаю: милость Аллаха больше
                моего греха».
              </p>
            </article>
            <article className="verse-card">
              <h2 className="oath-title">Напоминание о милости</h2>
              <p className="arabic-text">
                قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَى أَنفُسِهِمْ لَا
                تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ
              </p>
              <p>
                «Не отчаивайтесь в милости Аллаха. Воистину, Аллах прощает
                грехи полностью» (39:53).
              </p>
            </article>
          </div>
        </header>

        <section id="map" className="panel animate-rise delay-1">
          <h2 className="section-title">Как развивается срыв</h2>
          <p className="section-subtitle">
            Срыв почти никогда не происходит внезапно. Он растет по шагам.
            Твоя задача - перехватить его рано.
          </p>
          <div className="mt-6 grid gap-3 md:grid-cols-5">
            {relapseTimeline.map((item, index) => (
              <article key={item.title} className="timeline-card drift-card">
                <span className="timeline-step">{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="scale" className="panel animate-rise delay-1">
          <h2 className="section-title">Шкала тяги 0-5 и правильное действие</h2>
          <p className="section-subtitle">
            На 1-2 баллах ты управляешь легко. На 4 - уже пожар. Поэтому решать
            нужно раньше.
          </p>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {cravingScale.map((item) => (
              <article key={item.level} className="scale-card drift-card">
                <div className="scale-level">{item.level}</div>
                <div>
                  <h3>{item.state}</h3>
                  <p>{item.action}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="protocol" className="panel animate-rise delay-2">
          <h2 className="section-title">Экстренный протокол при тяге</h2>
          <p className="section-subtitle">
            Делается строго по шагам без внутреннего торга. Сначала тело,
            затем разум, затем поклонение.
          </p>
          <ol className="mt-6 grid gap-3 md:grid-cols-2">
            {urgeProtocol.map((step, index) => (
              <li key={step} className="protocol-item">
                <span className="protocol-index">
                  {(index + 1).toString().padStart(2, "0")}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6 rounded-2xl border border-red-500/35 bg-red-950/30 p-5 text-sm leading-7 text-red-100">
            Зависимый ум думает на 5 минут вперед. Зрелый ум думает на годы.
            Каждый перехваченный импульс - это тренировка характера.
          </div>
        </section>

        <section id="tools" className="panel animate-rise delay-2">
          <h2 className="section-title">Инструменты, которые реально снижают срывы</h2>
          <p className="section-subtitle">
            Это не теория. Выбери 5 инструментов и используй ежедневно.
          </p>
          <div className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {topTools.map((tool) => (
              <article key={tool.title} className="tool-card drift-card">
                <h3>{tool.title}</h3>
                <p className="tool-trigger">Когда: {tool.trigger}</p>
                <p>{tool.action}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="boundaries" className="grid gap-8 md:grid-cols-2">
          <article className="panel animate-rise delay-3">
            <h2 className="section-title">Границы безопасности</h2>
            <ul className="mt-5 space-y-3">
              {safetyBoundaries.map((item) => (
                <li key={item} className="list-check">
                  {item}
                </li>
              ))}
            </ul>
          </article>
          <article className="panel animate-rise delay-3">
            <h2 className="section-title">Сопротивление выздоровлению</h2>
            <p className="section-subtitle">
              Не только тяга срывает. Часто срывает внутренний саботаж.
            </p>
            <div className="mt-5 space-y-3">
              {resistancePatterns.map((item) => (
                <article key={item.trap} className="resistance-item">
                  <h3>{item.trap}</h3>
                  <p>{item.counter}</p>
                </article>
              ))}
            </div>
          </article>
        </section>

        <section id="mind" className="grid gap-8 md:grid-cols-2">
          <article className="panel animate-rise delay-4">
            <h2 className="section-title">Самооценка и мужское достоинство</h2>
            <p className="section-subtitle">
              Воздержание - это не только отказ от греха, это восстановление
              уважения к себе.
            </p>
            <ul className="mt-5 space-y-3">
              {dignityPlan.map((item) => (
                <li key={item} className="list-check">
                  {item}
                </li>
              ))}
            </ul>
          </article>
          <article className="panel animate-rise delay-4">
            <h2 className="section-title">Ежедневный минимум</h2>
            <ol className="mt-5 space-y-3">
              {dailyChecklist.map((item, index) => (
                <li key={item} className="month-plan-item">
                  <span className="month-plan-index">{index + 1}</span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          </article>
        </section>

        <section id="practice" className="panel animate-rise delay-5">
          <h2 className="section-title">Практика на неделю</h2>
          <p className="section-subtitle">
            Это рабочая часть: писать, анализировать, делать выводы и сразу
            менять поведение.
          </p>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {weeklyPractice.map((item) => (
              <article key={item} className="practice-item drift-card">
                {item}
              </article>
            ))}
          </div>
        </section>

        <section id="relapse" className="panel animate-rise delay-5">
          <h2 className="section-title">Если произошел срыв</h2>
          <p className="section-subtitle">
            Не застревать в стыде. Сразу возвращаться в систему.
          </p>
          <ol className="mt-6 grid gap-3 md:grid-cols-2">
            {relapseRecovery.map((item, index) => (
              <li key={item} className="protocol-item">
                <span className="protocol-index">
                  {(index + 1).toString().padStart(2, "0")}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </section>

        <section id="videos" className="panel animate-rise delay-5">
          <h2 className="section-title">Напоминания для сердца: Ад и Рай</h2>
          <p className="section-subtitle">
            Когда тяжело, напоминай себе о последствиях и о награде. Это
            возвращает фокус на вечность.
          </p>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <article className="video-card video-card-hell media-float">
              <h3 className="video-title">Чтение о муках Ада</h3>
              <div className="video-frame-wrap">
                <iframe
                  width="560"
                  height="315"
                  src="https://www.youtube.com/embed/ngS6MgLbNOk?si=prof4By1s4I8t97o"
                  title="Чтение Корана о муках Ада"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </article>
            <article className="video-card video-card-paradise media-float">
              <h3 className="video-title paradise-title">Напоминание о Рае</h3>
              <p className="paradise-note">
                Этот блок специально светлее: здесь акцент на надежде, милости и
                награде за терпение.
              </p>
              <div className="video-frame-wrap paradise-frame">
                <iframe
                  width="560"
                  height="315"
                  src="https://www.youtube.com/embed/drkQhvdohzA?si=rs4jbc-rw50wpw4X"
                  title="Чтение Корана о Рае"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </article>
          </div>
        </section>

        <footer className="panel animate-rise delay-5">
          <p className="font-[family-name:var(--font-heading)] text-xl leading-relaxed text-zinc-100 md:text-2xl">
            Сегодня я выбираю дисциплину. Сегодня я выбираю чистоту. Сегодня я
            выбираю силу.
          </p>
          <p className="mt-3 text-sm text-zinc-300 md:text-base">
            Поистине, кто оставит что-либо ради Аллаха, Аллах заменит ему тем,
            что лучше.
          </p>
          <p className="mt-6 text-xs uppercase tracking-[0.28em] text-zinc-500">
            С именем Аллаха я начинаю и продолжаю этот путь.
          </p>
        </footer>
      </main>
    </div>
  );
}
