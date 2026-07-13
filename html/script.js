document.addEventListener("DOMContentLoaded", () => {
    document.body.style.overflow = '';

    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });

    setTimeout(() => {
        updateTransform();
        setTimeout(() => {
            const newContent = document.getElementById("new-content");
            newContent.style.display = "flex";
            newContent.style.opacity = "0";
            newContent.style.transition = "opacity 0.5s ease-in";
            setTimeout(() => {
                newContent.style.opacity = "1";
            }, 10);
        }, 1000);
    }, 600);

    window.addEventListener("resize", updateTransform);

    const scrollLink = document.querySelector('.scroll-container a');
    if (scrollLink) {
        scrollLink.addEventListener('click', function(e) {
            e.preventDefault();
        });
    }

    const upButton = document.querySelector('#fixed-icons a[href="#page-top"]');
    if (upButton) {
        upButton.addEventListener('click', function(e) {
            e.preventDefault();
            const scrollContent = document.querySelector('.profile-scroll-content');
            const skillsSection = document.querySelector('#high-skill');

            if (scrollContent && skillsSection) {
                scrollContent.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }

    loadContent();
});

window.addEventListener("resize", function () {
    let element = document.querySelector(".starter-content.break");
    if (element) {
        if (window.innerWidth <= 1080) {
            element.innerHTML = "경험을 지닌,<br>";
        } else {
            element.innerHTML = "경험을 지닌,";
        }
    }
});

function updateTransform() {
    const backEnd = document.getElementById("back-end-container");
    const developer = document.getElementById("developer-container");
    if (!backEnd || !developer) return;
    developer.style.transform = "translateY(20%)";
    backEnd.style.transform = "translateY(-20%)";
}

async function loadContent() {
    const contentContainer = document.querySelector('.profile-scroll-content');
    if (!contentContainer) {
        console.error('profile-scroll-content 요소를 찾을 수 없습니다.');
        return;
    }

    try {
        const [aboutmeResponse, interviewResponse, skillsResponse, portfolioResponse, portfolioDetailsResponse] = await Promise.all([
            fetch('html/about-me.html').catch(err => { console.error('about-me.html 로드 실패:', err); throw err; }),
            fetch('html/interview.html').catch(err => { console.error('interview.html 로드 실패:', err); throw err; }),
            fetch('html/skills.html').catch(err => { console.error('skills.html 로드 실패:', err); throw err; }),
            fetch('html/portfolio.html').catch(err => { console.error('portfolio.html 로드 실패:', err); throw err; }),
            fetch('html/portfolio-details.html').catch(err => { console.error('portfolio-details.html 로드 실패:', err); throw err; })
        ]);

        const aboutmeHTML = await aboutmeResponse.text();
        const interviewHTML = await interviewResponse.text();
        const skillsHTML = await skillsResponse.text();
        const portfolioHTML = await portfolioResponse.text();
        const portfolioDetailsHTML = await portfolioDetailsResponse.text();

        // 상세 내용은 DOM에 직접 삽입하지 않고 파싱만 함
        const detailsDoc = document.createElement('div');
        detailsDoc.innerHTML = portfolioDetailsHTML;

        contentContainer.innerHTML = skillsHTML + portfolioHTML + aboutmeHTML /* + interviewHTML */;

        // portfolio.html의 각 항목에 data-detail ID로 상세 내용 주입
        document.querySelectorAll('.proj-accordion-item[data-detail]').forEach(item => {
            const id = item.getAttribute('data-detail');
            const detail = detailsDoc.querySelector('#detail-' + id);
            if (detail) {
                item.querySelector('.proj-accordion-body').innerHTML = detail.innerHTML;
            }
        });

        document.body.style.overflow = '';

        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });

        setupScrollTitleChange();
        setupPortfolioFilter();
        handleProjectLink();
    } catch (error) {
        console.error('콘텐츠 로드 실패:', error);
        console.error('오류 상세:', error.message, error.stack);
    }
}

function setupScrollTitleChange() {
    const scrollContent = document.querySelector('.profile-scroll-content');
    const titleElement = document.querySelector('.profile-title-fixed');

    if (!scrollContent || !titleElement) return;

    const interviewSection = document.querySelector('.interview-container');
    const skillsSection = document.querySelector('#high-skill');
    const portfolioSection = document.querySelector('.portfolio-section');
    const aboutmeSection = document.querySelector('.education-section');

    if (!skillsSection) return;

    scrollContent.addEventListener('scroll', function() {
        const scrollTop = scrollContent.scrollTop;
        const containerRect = scrollContent.getBoundingClientRect();

        const skillsTop = skillsSection.getBoundingClientRect().top - containerRect.top + scrollTop;
        const portfolioTop = portfolioSection ? portfolioSection.getBoundingClientRect().top - containerRect.top + scrollTop : Infinity;
        const aboutmeTop = aboutmeSection ? aboutmeSection.getBoundingClientRect().top - containerRect.top + scrollTop : Infinity;

        if (aboutmeSection && scrollTop >= aboutmeTop - 300) {
            titleElement.textContent = 'Profile';
        } else if (portfolioSection && scrollTop >= portfolioTop - 300) {
            titleElement.textContent = 'Portfolio';
        } else {
            titleElement.textContent = 'Skills';
        }
    });
}

function setupPortfolioFilter() {
    const options = document.querySelectorAll('.option');
    if (!options.length) return;

    // 초기 상태 설정
    const selectedOption = document.querySelector('.option.selected');
    if (selectedOption) {
        const selectedValue = selectedOption.getAttribute('data-value');
        const groupLabel = document.querySelector('.proj-group-label');
        if (groupLabel) {
            groupLabel.style.display = selectedValue === 'option3' ? 'block' : 'none';
        }
    }

    options.forEach(option => {
        option.addEventListener('click', function() {
            options.forEach(opt => opt.classList.remove('selected'));
            this.classList.add('selected');

            const selectedValue = this.getAttribute('data-value');
            const portfolioItems = document.querySelectorAll('.portfolio-item');
            const groupLabel = document.querySelector('.proj-group-label');

            portfolioItems.forEach(item => {
                if (selectedValue === 'all' || item.classList.contains(selectedValue)) {
                    item.style.display = 'block';
                } else {
                    item.style.display = 'none';
                }
            });

            if (groupLabel) {
                groupLabel.style.display = selectedValue === 'option3' ? 'block' : 'none';
            }
        });
    });
}

function toggleAccordion(element) {
    const parent = element.parentElement;
    parent.classList.toggle("active");
}

function toggleProjAccordion(element) {
    const item = element.parentElement;
    item.classList.toggle('active');
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        const fixedIcons = document.getElementById('fixed-icons');
        if (fixedIcons) {
            fixedIcons.style.display = 'none';
        }
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
        const fixedIcons = document.getElementById('fixed-icons');
        if (fixedIcons) {
            fixedIcons.style.display = 'flex';
        }
    }
}

document.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal-overlay')) {
        const modal = e.target.closest('.modal');
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
            const fixedIcons = document.getElementById('fixed-icons');
            if (fixedIcons) {
                fixedIcons.style.display = 'flex';
            }
        }
    }
});

// 메인 → Skills 슬라이드 기능
let isScrolling = false;

document.addEventListener('wheel', (e) => {
    if (isScrolling) return;

    const profileSection = document.getElementById('profile-section');
    if (!profileSection) return;

    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const delta = e.deltaY;

    // 메인 페이지에서 아래로 스크롤 → Skills로 이동
    if (scrollY < 100 && delta > 0) {
        console.log('Moving to profile section');
        isScrolling = true;
        const profileTop = profileSection.offsetTop;
        window.scrollTo({ top: profileTop, behavior: 'smooth' });
        setTimeout(() => { isScrolling = false; }, 1200);
    }
}, { passive: true });

// URL 파라미터로 특정 프로젝트 열기
function handleProjectLink() {
    const urlParams = new URLSearchParams(window.location.search);
    const projectId = urlParams.get('project');

    if (projectId) {
        // 먼저 profile-section으로 이동 (메인 → 포트폴리오)
        const profileSection = document.getElementById('profile-section');
        if (profileSection) {
            window.scrollTo({ top: profileSection.offsetTop, behavior: 'smooth' });
        }

        // 포트폴리오 섹션 로드 후 해당 항목으로 스크롤
        setTimeout(() => {
            const scrollContent = document.querySelector('.profile-scroll-content');
            const targetItem = document.querySelector(`.proj-accordion-item[data-detail="${projectId}"]`);

            if (targetItem && scrollContent) {
                const portfolioSection = document.querySelector('.portfolio-section');
                const itemPosition = targetItem.offsetTop;
                const portfolioPosition = portfolioSection ? portfolioSection.offsetTop : 0;

                scrollContent.scrollTo({ top: itemPosition - 200, behavior: 'smooth' });

                // 아코디언 열기
                setTimeout(() => {
                    targetItem.classList.add('active');
                }, 600);
            } else {
                console.log('Could not find targetItem or scrollContent');
            }
        }, 1500);
    } else {
        console.log('No project parameter in URL');
    }
}

