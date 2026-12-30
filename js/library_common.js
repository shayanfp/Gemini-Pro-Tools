(function() {
    // Shared global namespace for communicating between scripts
    window.GPL = window.GPL || {};

    GPL.icons = {
        save: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>`,
        library: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
        use: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 10 4 15 9 20"></polyline><path d="M20 4v7a4 4 0 0 1-4 4H4"></path></svg>`,
        edit: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`,
        delete: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>`,
        close: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
        bell: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`,
        bellOff: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13.73 21a2 2 0 0 1-3.46 0"></path><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`,
        alarm: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"></circle><path d="M12 9v4l2 2"></path><path d="M5 3L2 6"></path><path d="M22 6l-3-3"></path></svg>`,
        rtl: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 6H3"/><path d="M17 12H3"/><path d="M11 18H3"/><path d="m7 3-4 4 4 4"/></svg>`,
        export: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
        import: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
        markdown: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h20v18H2z"></path><path d="m14 13 3 4 3-4"></path><path d="M17 17V7"></path><path d="M4 17V7l3 5 3-5v10"></path></svg>`,
        copy: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`,
        check: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
        fullscreen: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>`,
        minimize: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"></polyline><polyline points="20 10 14 10 14 4"></polyline><line x1="14" y1="10" x2="21" y2="3"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>`,
        eye: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
        eyeOff: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`,
        flip: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"></polyline><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><polyline points="7 23 3 19 7 15"></polyline><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>`,
        table: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="3" y1="15" x2="21" y2="15"></line><line x1="12" y1="3" x2="12" y2="21"></line></svg>`,
        sliders: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line></svg>`,
        chevronRight: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`,
        chevronLeft: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>`
    };

    GPL.locales = {
        fa: {
            geminiTools: "ابزارهای Gemini",
            promptLibrary: "کتابخانه پرامپت",
            chatLibrary: "کتابخانه چت‌ها",
            settings: "تنظیمات",
            toggleTheme: "تغییر پوسته",
            close: "بستن",
            promptTitlePlaceholder: "عنوان پرامپت...",
            promptTextPlaceholder: "متن کامل پرامپت...",
            saveNewPrompt: "ذخیره پرامپت جدید",
            cancelEdit: "لغو ویرایش",
            savedPromptsTitle: "پرامپت‌های ذخیره شده",
            noPromptsSaved: "هنوز پرامپتی ذخیره نشده است.",
            copyPrompt: "کپی کردن پرامپت",
            edit: "ویرایش",
            delete: "حذف",
            confirmDeletePrompt: "آیا از حذف این پرامپت مطمئن هستید؟",
            saveChanges: "ذخیره تغییرات",
            copied: "کپی شد!",
            savedChatsTitle: "چت‌های ذخیره شده",
            addManually: "+ افزودن Markdown",
            addManuallyShort: "+ افزودن دستی",
            selectChatToView: "یک چت را برای مشاهده انتخاب کنید.",
            continueChat: "ادامه چت (کپی کردن کل Markdown)",
            copiedContinueChat: "کپی شد! حالا می‌تونی توی چت جمینای پِیستش کنی.",
            addMarkdownTitle: "افزودن دستی فایل Markdown",
            editMarkdownTitle: "ویرایش Markdown چت",
            markdownPlaceholder: "محتوای فایل .md خود را اینجا پیست کنید...",
            cancel: "لغو",
            add: "افزودن",
            chatExportDefaults: "پیش‌فرض‌های خروجی چت",
            downloadDefault: "دانلود فایل Markdown به صورت پیش‌فرض",
            saveLibraryDefault: "افزودن به کتابخانه چت‌ها به صورت پیش‌فرض",
            notificationDefaults: "تنظیمات پیش‌فرض اعلان",
            none: "هیچکدام",
            enableNotify: "روشن شدن \"باخبر\"",
            enableAlarm: "روشن شدن \"آلارم\"",
            managePromptData: "مدیریت داده‌های پرامپت",
            import: "وارد کردن",
            export: "خروجی گرفتن",
            libraryEmpty: "کتابخانه پرامپت شما خالی است.",
            confirmImport: "شما در حال وارد کردن {count} پرامپت هستید. ادامه می‌دهید؟",
            importSuccess: "{count} پرامپت جدید وارد شد.",
            errorPrefix: "خطا: ",
            invalidFileFormat: "فرمت فایل نامعتبر است.",
            noChatsSaved: "هیچ چتی ذخیره نشده است.",
            confirmDeleteChat: "آیا از حذف این چت مطمئن هستید؟",
            showFullTextSent: "نمایش کامل متنی که فرستادم",
            exitFullscreen: "خروج از تمام صفحه",
            fullscreen: "تمام صفحه",
            alreadySaved: "از قبل ذخیره شده!",
            savedSuccess: "ذخیره شد!",
            savePromptBtn: "ذخیره پرامپت",
            forceHumanModeTitle: "فورس متد انسانی (امن‌تر اما کندتر)",
            markdownExportBtn: "خروجی Markdown",
            preparing: "در حال آماده‌سازی...",
            waitInTab: "لطفاً در تب منتظر بمانید",
            stop: "توقف",
            stoppingAndSaving: "در حال توقف و ساخت فایل...",
            exportStoppedEmptyToast: "عملیات خروجی متوقف شد و پیامی ذخیره نشد.",
            exportNoMessagesToast: "هیچ پیامی برای خروجی گرفتن در این صفحه پیدا نشد! صفحه را رفرش کنید یا مطمئن شوید چت بارگذاری شده است.",
            exportStoppedPartialTitle: "⏹ خروجی متوقف شد (ذخیره بخش استخراج‌شده)",
            exportStoppedPartialDesc: "عملیات متوقف شد. پیام‌هایی که تا این لحظه کپی شده‌اند را می‌توانید ذخیره یا کپی کنید:",
            loadingOlder: "در حال بارگذاری پیام‌های قدیمی‌تر...",
            aiChatPage: "صفحه‌ی چت با AI",
            textExtractionError: "[خطا در استخراج متن]",
            retryingMessage: "🔄 تلاش مجدد قطعی برای پیام {index}...",
            extractingMessage: "در حال استخراج... پیام {index} از {total}",
            unusualDelay: "⏳ تأخیر غیرعادی! در حال تلاش مجدد...",
            exportCancelledByUser: "\n> 🛑 **عملیات خروجی در این نقطه توسط کاربر متوقف شد.**\n",
            extensionWarning: "> ⚠️ **اخطار اکستنشن:** ارتباط با دکمه‌ی کپی ناموفق بود (احتمالاً به دلیل قطعی اینترنت یا محدودیت مرورگر). پیام‌های هوش مصنوعی مستقیماً از روی صفحه استخراج شده‌اند و ممکن است قالب‌بندی markdown کاملی نداشته باشند.\n\n---\n\n",
            exportSuccessTitle: "✨ خروجی موفق: چتت در مورد چی بود؟!",
            exportSuccessDesc: "عنوان چت را برای ذخیره وارد کنید و عملیات‌های مورد نظر را انتخاب نمایید:",
            includeHeaderOption: "افزودن هدر و مشخصات چت در ابتدای فایل",
            includeHeaderDefault: "افزودن هدر و مشخصات چت به صورت پیش‌فرض",
            downloadMarkdownOption: "دانلود فایل Markdown",
            addToLibraryOption: "افزودن به کتابخانه چت‌ها",
            copyFullMarkdown: "کپی کل محتوا (Markdown)",
            copiedFullMarkdown: "کل متن با موفقیت کپی شد!",
            copyError: "خطا در کپی متن",
            confirmAndFinish: "تایید و اتمام",
            exportSuccessAlert: "عملیات خروجی با موفقیت انجام شد، اما به دلیل اختلال در کپی برخی پیام‌ها (مثل قطعی اینترنت یا مسدود شدن کلیپ‌بورد)، اکستنشن از \"متد بحرانی\" برای نجات دادن پیام‌ها استفاده کرد. لطفاً پیام‌های دارای اخطار ⚠️ را در فایل دانلودی چک کنید.",
            aiProcessingFinished: "پردازش هوش مصنوعی به پایان رسید!",
            alarmActiveBadge: "آلارم فعال",
            alarmFinishedAt: "پاسخ در ساعت {time} آماده شد.",
            alarmDismissHint: "یا کلید {esc} / {enter} را بزنید",
            gotIt: "دیدم و قطع صدا",
            notifyMeBtn: "باخبر!",
            notifyMeTooltip: "وقتی تمام شد با یک صدای کوتاه خبرم کن!",
            alarmBtn: "آلارم!",
            alarmTooltip: "وقتی تمام شد تا 3 دقیقه آلارم پخش کن!",
            canvasRtlTooltip: "تغییر جهت متن Canvas",
            inputRtlTooltip: "تغییر جهت کادر ورودی",
            openPromptLibraryTooltip: "باز کردن کتابخانه پرامپت",
            langSettingsTitle: "تنظیمات زبان / Language Settings",
            langPersian: "فارسی (Persian)",
            langEnglish: "English",
            langChangeConfirm: "تغییر زبان نیاز به بارگذاری مجدد صفحه دارد. آیا مایلید صفحه اکنون مجدداً بارگذاری شود؟",
            chatTitle: "عنوان چت",
            date: "تاریخ",
            manualChatTitle: "چت وارد شده دستی",
            showLeaveMessageTitle: "جلوگیری از بسته شدن اتفاقی تب",
            customFontTitle: "فونت دلخواه (سراسری)",
            customFontPlaceholder: "مثلا iransans (اگر خالی باشد، فونت صفحه دستکاری نمی‌شود)",
            devSignature: "طراحی شده با 💚 توسط <strong>شایان فرهنگ پژوه</strong>",
            devWebsiteUrl: "https://shayanfp.ir",
            showOriginalTable: "نمایش جدول اصلی",
            hideOriginalTable: "مخفی کردن جدول اصلی",
            copyTableBtn: "کپی جدول",
            tableCopiedBtn: "کپی شد",
            tableCopyFailedToast: "کپی جدول با خطا مواجه شد.",
            copyTableMenuTooltip: "انتخاب فرمت کپی جدول",
            copyTableOptWordClassic: "فرمول Word (استاندارد)",
            copyTableOptWordWrap: "جدول با فرمول Word (با Wrap)",
            copyTableOptPlain: "کپی ساده‌ی جدول (بدون فرمول)",
            flipTableDirection: "تغییر جهت جدول (راست/چپ)",
            toggleTablesOnTooltip: "جداول سفارشی فعال است (کلیک برای بازگشت به حالت عادی)",
            toggleTablesOffTooltip: "جداول در حالت عادی جمینای (کلیک برای فعال‌سازی جداول سفارشی)",
            exportOptionsTooltip: "تنظیمات و محدوده خروجی",
            exportOptionsTitle: "محدوده و روش خروجی",
            exportScopeAll: "کل چت",
            exportScopeLastN: "آخرین N پیام",
            exportScopeAiOnly: "فقط پاسخ‌های AI",
            exportScopeUserOnly: "فقط پرامپت‌های من",
            exportLastNLabel: "تعداد آخرین پیام‌ها:",
            exportSafeModeLabel: "حالت امن (کندتر، با مکث بیشتر)",
            exportModeBridge: "اتصال مستقیم فعال (بدون دستکاری کلیپ‌بورد)",
            exportModeFallback: "حالت سازگار (رفرش تب برای حالت پرسرعت)",
            startExportBtn: "شروع خروجی",
            collapseBarTooltip: "جمع کردن نوار ابزار",
            expandBarTooltip: "باز کردن ابزارهای Gemini",
            waitingGeminiSlow: "جمینای هنوز در حال آماده‌سازی متن پیام {index} است...",
            confirmTitle: "تأیید عملیات",
            confirmOk: "تأیید",
            confirmCancel: "انصراف",
            updateExistingChatOption: "به‌روزرسانی نسخه قبلی همین چت در کتابخانه",
            exportProgressCount: "{current} از {total}",
            exportElapsed: "{sec} ثانیه",
            exportSelectedCount: "{selected} از {total} پیام انتخاب شده",
            exportLoadedCount: "{total} پیام در صفحه بارگذاری شده",
            loadingOlderCount: "در حال بارگذاری پیام‌های قدیمی‌تر... ({count} پیام)",
            badgeClickHint: "انتخاب آخرین {n} پیام (کلیک کنید)",
            closeTooltip: "بستن",
            exportScopeBadgeAi: "AI",
            exportScopeBadgeUser: "من",
            exportAllChats: "خروجی همه چت‌ها (.md)",
            exportAllChatsShort: "خروجی (.md)",
            manageChatData: "مدیریت داده‌های چت‌ها",
            exportAllChatsMd: "خروجی گرفتن از تمام چت‌ها (.md)",
            exportChatsModalTitle: "خروجی چت‌ها به صورت Markdown",
            exportChatsModalDesc: "شما در حال گرفتن خروجی از {count} چت ذخیره شده هستید. نحوه ذخیره را انتخاب کنید:",
            exportMethodFolder: "📁 ذخیره در یک پوشه دلخواه سیستم",
            exportMethodFolderDesc: "انتخاب پوشه در کامپیوتر و ذخیره مستقیم تمام چت‌ها به صورت فایل‌های مجزای .md",
            exportMethodZip: "📦 دانلود یکجای فایل فشرده (ZIP)",
            exportMethodZipDesc: "دانلود یک فایل زیپ حاوی تمام فایل‌های .md چت‌ها",
            exportJsonBackup: "پشتیبان‌گیری (JSON)",
            importJsonBackup: "بازیابی (JSON)",
            confirmImportChats: "شما در حال وارد کردن {count} چت هستید. ادامه می‌دهید؟",
            importChatsSuccess: "{count} چت جدید با موفقیت وارد شد.",
            exportChatsSuccessFolder: "{count} فایل Markdown با موفقیت در پوشه انتخاب‌شده ذخیره شدند.",
            exportChatsSuccessZip: "فایل فشرده حاوی {count} فایل .md با موفقیت ایجاد و دانلود شد.",
            noChatsToExport: "هیچ چتی ذخیره نشده است.",
            savingFilesProgress: "در حال ذخیره فایل‌ها... ({current} از {total})",
            downloadChat: "دانلود فایل Markdown این چت",
            folderPickerNotSupported: "قابلیت انتخاب مستقیم پوشه در این محیط مرورگر پشتیبانی نمی‌شود. فایل‌ها به صورت فایل فشرده ZIP دانلود می‌شوند."
        },
        en: {
            geminiTools: "Gemini Tools",
            promptLibrary: "Prompt Library",
            chatLibrary: "Chat Library",
            settings: "Settings",
            toggleTheme: "Toggle Theme",
            close: "Close",
            promptTitlePlaceholder: "Prompt title...",
            promptTextPlaceholder: "Full prompt text...",
            saveNewPrompt: "Save New Prompt",
            cancelEdit: "Cancel Edit",
            savedPromptsTitle: "Saved Prompts",
            noPromptsSaved: "No prompts saved yet.",
            copyPrompt: "Copy Prompt",
            edit: "Edit",
            delete: "Delete",
            confirmDeletePrompt: "Are you sure you want to delete this prompt?",
            saveChanges: "Save Changes",
            copied: "Copied!",
            savedChatsTitle: "Saved Chats",
            addManually: "+ Add Markdown",
            addManuallyShort: "+ Add Manually",
            selectChatToView: "Select a chat to view.",
            continueChat: "Continue Chat (Copy full Markdown)",
            copiedContinueChat: "Copied! Now you can paste it in Gemini chat.",
            addMarkdownTitle: "Add Markdown Manually",
            editMarkdownTitle: "Edit Chat Markdown",
            markdownPlaceholder: "Paste your .md file content here...",
            cancel: "Cancel",
            add: "Add",
            chatExportDefaults: "Default Chat Export Settings",
            downloadDefault: "Download Markdown file by default",
            saveLibraryDefault: "Add to chat library by default",
            notificationDefaults: "Default Notification Settings",
            none: "None",
            enableNotify: "Enable 'Notify'",
            enableAlarm: "Enable 'Alarm'",
            managePromptData: "Prompt Data Management",
            import: "Import",
            export: "Export",
            libraryEmpty: "Your prompt library is empty.",
            confirmImport: "You are importing {count} prompts. Do you want to continue?",
            importSuccess: "{count} new prompts imported.",
            errorPrefix: "Error: ",
            invalidFileFormat: "Invalid file format.",
            noChatsSaved: "No chats saved yet.",
            confirmDeleteChat: "Are you sure you want to delete this chat?",
            showFullTextSent: "Show full text sent",
            exitFullscreen: "Exit Fullscreen",
            fullscreen: "Fullscreen",
            alreadySaved: "Already saved!",
            savedSuccess: "Saved!",
            savePromptBtn: "Save Prompt",
            forceHumanModeTitle: "Force human method (safer but slower)",
            markdownExportBtn: "Markdown Export",
            preparing: "Preparing...",
            waitInTab: "Please wait in this tab",
            stop: "Stop",
            stoppingAndSaving: "Stopping and generating file...",
            exportStoppedEmptyToast: "Export stopped before any message was copied.",
            exportNoMessagesToast: "No messages could be detected on this page for export. Please refresh or make sure the chat is loaded.",
            exportStoppedPartialTitle: "⏹ Export Stopped (Partial Save)",
            exportStoppedPartialDesc: "Export was cancelled. You can still save or copy the messages extracted so far:",
            loadingOlder: "Loading older messages...",
            aiChatPage: "AI Chat Page",
            textExtractionError: "[Error extracting text]",
            retryingMessage: "🔄 Retrying message {index}...",
            extractingMessage: "Extracting... message {index} of {total}",
            unusualDelay: "Unusual delay! Retrying...",
            exportCancelledByUser: "\n> 🛑 **Export operation was stopped by the user at this point.**\n",
            extensionWarning: "> ⚠️ **Extension Warning:** Connection with the copy button failed (possibly due to network issues or browser restrictions). AI messages were extracted directly from the page and may lack complete markdown formatting.\n\n---\n\n",
            exportSuccessTitle: "✨ Successful Export: What was your chat about?",
            exportSuccessDesc: "Enter chat title to save and select desired actions:",
            includeHeaderOption: "Include title, date & header at top",
            includeHeaderDefault: "Include chat header by default",
            downloadMarkdownOption: "Download Markdown file",
            addToLibraryOption: "Add to chat library",
            copyFullMarkdown: "Copy Full Markdown",
            copiedFullMarkdown: "Full content copied!",
            copyError: "Failed to copy text",
            confirmAndFinish: "Confirm & Finish",
            exportSuccessAlert: "Export completed successfully, but due to issues copying some messages (like network disconnect or clipboard block), the extension used the \"critical method\" to recover messages. Please check messages with ⚠️ warning in the downloaded file.",
            aiProcessingFinished: "AI processing finished!",
            alarmActiveBadge: "Alarm active",
            alarmFinishedAt: "Response ready at {time}.",
            alarmDismissHint: "Or press {esc} / {enter}",
            gotIt: "Got it & stop sound",
            notifyMeBtn: "Notify!",
            notifyMeTooltip: "Notify me with a short sound when finished!",
            alarmBtn: "Alarm!",
            alarmTooltip: "Play alarm for up to 3 minutes when finished!",
            canvasRtlTooltip: "Toggle Canvas text direction",
            inputRtlTooltip: "Toggle input box direction",
            openPromptLibraryTooltip: "Open Prompt Library",
            langSettingsTitle: "Language Settings",
            langPersian: "Persian (فارسی)",
            langEnglish: "English",
            langChangeConfirm: "Changing language requires reloading the page. Do you want to reload now?",
            chatTitle: "Chat Title",
            date: "Date",
            manualChatTitle: "Manually Imported Chat",
            showLeaveMessageTitle: "Prevent accidental tab closure",
            customFontTitle: "Custom Font (Global)",
            customFontPlaceholder: "e.g., iransans (leave empty to keep page font)",
            devSignature: "Designed with 💚 by <strong>Shayan Farhang Pazhooh</strong>",
            devWebsiteUrl: "https://shayanfp.ir/en",
            showOriginalTable: "Show Original Table",
            hideOriginalTable: "Hide Original Table",
            copyTableBtn: "Copy Table",
            tableCopiedBtn: "Copied",
            tableCopyFailedToast: "Failed to copy table.",
            copyTableMenuTooltip: "Choose copy format",
            copyTableOptWordClassic: "Word Equations (standard)",
            copyTableOptWordWrap: "Word Equations (wrappable)",
            copyTableOptPlain: "Plain copy (no equations)",
            flipTableDirection: "Flip Table Direction",
            toggleTablesOnTooltip: "Custom tables enabled (click for original Gemini tables)",
            toggleTablesOffTooltip: "Original Gemini tables (click to enable custom tables)",
            exportOptionsTooltip: "Export options & range",
            exportOptionsTitle: "Export Scope & Mode",
            exportScopeAll: "Full chat",
            exportScopeLastN: "Last N messages",
            exportScopeAiOnly: "AI responses only",
            exportScopeUserOnly: "My prompts only",
            exportLastNLabel: "Last messages count:",
            exportSafeModeLabel: "Safe mode (slower, extra pacing)",
            exportModeBridge: "Direct bridge active (clipboard untouched)",
            exportModeFallback: "Compatibility mode (refresh tab for fast mode)",
            startExportBtn: "Start Export",
            collapseBarTooltip: "Collapse toolbar",
            expandBarTooltip: "Expand Gemini Tools",
            waitingGeminiSlow: "Gemini is still preparing message {index}...",
            confirmTitle: "Confirm Action",
            confirmOk: "Confirm",
            confirmCancel: "Cancel",
            updateExistingChatOption: "Update existing copy of this chat in library",
            exportProgressCount: "{current} / {total}",
            exportElapsed: "{sec}s",
            exportSelectedCount: "{selected} of {total} messages selected",
            exportLoadedCount: "{total} messages loaded on page",
            loadingOlderCount: "Loading older messages... ({count} messages)",
            badgeClickHint: "Select last {n} messages (click)",
            closeTooltip: "Close",
            exportScopeBadgeAi: "AI",
            exportScopeBadgeUser: "Me",
            exportAllChats: "Export All Chats (.md)",
            exportAllChatsShort: "Export (.md)",
            manageChatData: "Chat Data Management",
            exportAllChatsMd: "Export All Chats (.md)",
            exportChatsModalTitle: "Export Chats as Markdown",
            exportChatsModalDesc: "You are exporting {count} saved chats. Choose how you want to save them:",
            exportMethodFolder: "📁 Save to a Local Folder",
            exportMethodFolderDesc: "Pick a folder on your computer and save all chats directly as separate .md files",
            exportMethodZip: "📦 Download as ZIP Archive",
            exportMethodZipDesc: "Download a single .zip archive containing all chat .md files",
            exportJsonBackup: "Backup (JSON)",
            importJsonBackup: "Restore (JSON)",
            confirmImportChats: "You are importing {count} chats. Do you want to continue?",
            importChatsSuccess: "{count} new chats imported successfully.",
            exportChatsSuccessFolder: "Successfully saved {count} Markdown files to the selected folder.",
            exportChatsSuccessZip: "ZIP archive containing {count} .md files generated and downloaded.",
            noChatsToExport: "No chats saved yet.",
            savingFilesProgress: "Saving files... ({current} of {total})",
            downloadChat: "Download Markdown for this chat",
            folderPickerNotSupported: "Direct folder selection is not supported in this browser environment. Downloading as a ZIP archive instead."
        }
    };

    GPL.currentLang = 'fa';

    GPL.t = function(key, replacements = {}) {
        const lang = GPL.currentLang || 'fa';
        let text = (GPL.locales[lang] && GPL.locales[lang][key]) || (GPL.locales['fa'] && GPL.locales['fa'][key]) || key;
        for (const [k, v] of Object.entries(replacements)) {
            text = text.replace(`{${k}}`, v);
        }
        return text;
    };

    GPL.loadLanguageAndInit = function(callback) {
        chrome.storage.local.get({ gpl_lang: 'fa' }, (data) => {
            GPL.currentLang = data.gpl_lang;
            if (callback) callback();
        });
    };

    GPL.escapeHTML = function(str) {
        const p = document.createElement("p");
        p.textContent = str;
        return p.innerHTML;
    };

    // Custom non-blocking Toast notification (extension-scoped, does not touch window.alert)
    GPL.toast = function(message, type = 'info', duration = 3800) {
        let stack = document.getElementById('gpl-toast-stack');
        if (!stack) {
            stack = document.createElement('div');
            stack.id = 'gpl-toast-stack';
            stack.className = 'gpl-toast-stack';
            document.body.appendChild(stack);
        }
        if (GPL.currentLang === 'en') {
            stack.classList.add('gpl-lang-en');
        } else {
            stack.classList.remove('gpl-lang-en');
        }

        const iconMap = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };

        const toast = document.createElement('div');
        toast.className = `gpl-toast gpl-toast-${type}`;
        toast.setAttribute('role', 'status');

        const iconEl = document.createElement('span');
        iconEl.className = 'gpl-toast-icon';
        iconEl.textContent = iconMap[type] || iconMap.info;

        const textEl = document.createElement('span');
        textEl.className = 'gpl-toast-text';
        textEl.textContent = String(message ?? '');

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'gpl-toast-close';
        closeBtn.textContent = '×';

        const dismiss = () => {
            if (toast._dismissed) return;
            toast._dismissed = true;
            toast.classList.remove('gpl-show');
            setTimeout(() => toast.remove(), 240);
        };
        closeBtn.onclick = dismiss;

        toast.appendChild(iconEl);
        toast.appendChild(textEl);
        toast.appendChild(closeBtn);
        stack.appendChild(toast);

        requestAnimationFrame(() => toast.classList.add('gpl-show'));

        if (duration > 0) {
            setTimeout(dismiss, duration);
        }
        return dismiss;
    };

    // Custom Promise-based Confirm dialog (extension-scoped, does not touch window.confirm)
    GPL.confirm = function(message, options = {}) {
        return new Promise((resolve) => {
            const existing = document.getElementById('gpl-confirm-overlay');
            if (existing) existing.remove();

            const overlay = document.createElement('div');
            overlay.id = 'gpl-confirm-overlay';
            overlay.className = 'gpl-confirm-overlay' + (GPL.currentLang === 'en' ? ' gpl-lang-en' : '');

            const card = document.createElement('div');
            card.className = 'gpl-confirm-card';
            card.setAttribute('role', 'dialog');
            card.setAttribute('aria-modal', 'true');

            const title = document.createElement('h3');
            title.className = 'gpl-confirm-title';
            title.textContent = options.title || GPL.t('confirmTitle');

            const desc = document.createElement('p');
            desc.className = 'gpl-confirm-desc';
            desc.textContent = String(message ?? '');

            const actions = document.createElement('div');
            actions.className = 'gpl-confirm-actions';

            const cancelBtn = document.createElement('button');
            cancelBtn.type = 'button';
            cancelBtn.className = 'gpl-btn gpl-btn-secondary';
            cancelBtn.textContent = options.cancelText || GPL.t('confirmCancel');

            const okBtn = document.createElement('button');
            okBtn.type = 'button';
            okBtn.className = 'gpl-btn ' + (options.danger ? 'gpl-btn-danger' : 'gpl-btn-primary');
            okBtn.textContent = options.confirmText || GPL.t('confirmOk');

            actions.appendChild(okBtn);
            actions.appendChild(cancelBtn);
            card.appendChild(title);
            card.appendChild(desc);
            card.appendChild(actions);
            overlay.appendChild(card);
            document.body.appendChild(overlay);

            let resolved = false;
            const cleanup = (result) => {
                if (resolved) return;
                resolved = true;
                document.removeEventListener('keydown', onKeyDown, true);
                overlay.classList.remove('gpl-show');
                setTimeout(() => {
                    overlay.remove();
                    resolve(result);
                }, 180);
            };

            const onKeyDown = (e) => {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    cleanup(false);
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    cleanup(true);
                }
            };

            okBtn.onclick = () => cleanup(true);
            cancelBtn.onclick = () => cleanup(false);
            overlay.onclick = (e) => {
                if (e.target === overlay) cleanup(false);
            };
            document.addEventListener('keydown', onKeyDown, true);

            requestAnimationFrame(() => {
                overlay.classList.add('gpl-show');
                okBtn.focus();
            });
        });
    };

    // Private Module-Level State
    let libraryModal = null;
    let prompts = [];
    let savedChats = [];
    let currentLoadedChatContent = '';
    const isExtensionPopup = !window.location.pathname.endsWith('library.html');

    // DOM Elements (assigned on initCommon)
    let promptList, saveBtn, cancelEditBtn, promptIdInput, promptTitleInput, promptTextInput;
    let chatListContainer, chatMessagesContainer, chatHeader, chatViewTitle, chatViewDate;
    let addChatBtn, importMdModal, cancelMdBtn, saveMdBtn, importMdText;
    let chkExportDl, chkExportLib, chkLeaveMessage, txtCustomFont;

    GPL.initCommon = function() {
        libraryModal = document.getElementById('gemini-prompt-library-modal');
        if (!libraryModal) {
            libraryModal = document.createElement('div');
            libraryModal.id = 'gemini-prompt-library-modal';
            document.body.appendChild(libraryModal);
        }
        
        if (libraryModal.querySelector('.gpl-modal-content')) return;

        if (GPL.currentLang === 'en') {
            libraryModal.classList.add('gpl-lang-en');
            document.body.classList.add('gpl-lang-en');
            if (!isExtensionPopup) {
                document.documentElement.dir = 'ltr';
                document.documentElement.lang = 'en';
            }
        } else {
            libraryModal.classList.remove('gpl-lang-en');
            document.body.classList.remove('gpl-lang-en');
            if (!isExtensionPopup) {
                document.documentElement.dir = 'rtl';
                document.documentElement.lang = 'fa';
            }
        }

        libraryModal.innerHTML = `
        <div class="gpl-modal-content">
            <div class="gpl-modal-header">
                <div style="display: flex; align-items: center; gap: 20px;">
                    <h1 data-gpl-t="geminiTools">${GPL.t('geminiTools')}</h1>
                    <div class="gpl-tabs">
                        <button class="gpl-tab-btn active" data-tab="prompts" data-gpl-t="promptLibrary">${GPL.t('promptLibrary')}</button>
                        <button class="gpl-tab-btn" data-tab="chats" data-gpl-t="chatLibrary">${GPL.t('chatLibrary')}</button>
                        <button class="gpl-tab-btn" data-tab="settings" data-gpl-t="settings">${GPL.t('settings')}</button>
                    </div>
                </div>
                <div style="display: flex; gap: 10px; align-items: center;">
                    ${!isExtensionPopup ? `<button id="gpl-theme-toggle" data-gpl-t-title="toggleTheme" title="${GPL.t('toggleTheme')}" style="background:none;border:none;cursor:pointer;font-size:1.2em;">🌓</button>` : ''}
                    <button id="gpl-close-modal-btn" data-gpl-t-title="close" title="${GPL.t('close')}" style="background:none;border:none;color:var(--gpl-secondary-text-color);cursor:pointer;font-size:1.2em;">✖</button>
                </div>
            </div>
            <main>
                <div id="gpl-tab-prompts" class="gpl-tab-content active">
                    <div class="gpl-prompt-form">
                        <input type="hidden" id="gpl-prompt-id">
                        <input type="text" id="gpl-prompt-title" data-gpl-t-placeholder="promptTitlePlaceholder" placeholder="${GPL.t('promptTitlePlaceholder')}">
                        <textarea id="gpl-prompt-text" data-gpl-t-placeholder="promptTextPlaceholder" placeholder="${GPL.t('promptTextPlaceholder')}" rows="5"></textarea>
                        <div class="gpl-form-buttons">
                            <button id="gpl-save-btn" class="gpl-btn gpl-btn-primary" data-gpl-t="saveNewPrompt">${GPL.t('saveNewPrompt')}</button>
                            <button id="gpl-cancel-edit-btn" class="gpl-btn gpl-btn-secondary" data-gpl-t="cancelEdit" style="display: none;">${GPL.t('cancelEdit')}</button>
                        </div>
                    </div>
                    <div class="gpl-prompt-list-container">
                        <h2 data-gpl-t="savedPromptsTitle">${GPL.t('savedPromptsTitle')}</h2>
                        <div id="gpl-prompt-list"></div>
                    </div>
                </div>

                <div id="gpl-tab-chats" class="gpl-tab-content" style="display: none;">
                    <div class="gpl-chats-layout">
                        <div class="gpl-chats-sidebar">
                            <div class="gpl-chats-sidebar-header">
                                <h2 data-gpl-t="savedChatsTitle">${GPL.t('savedChatsTitle')}</h2>
                                <div class="gpl-chats-sidebar-actions">
                                    <button id="gpl-export-all-chats-btn" class="gpl-btn gpl-btn-secondary" data-gpl-t-title="exportAllChats" title="${GPL.t('exportAllChats')}">
                                        ${GPL.icons.export} <span data-gpl-t="exportAllChatsShort">${GPL.t('exportAllChatsShort')}</span>
                                    </button>
                                    <button id="gpl-add-chat-btn" class="gpl-btn gpl-btn-primary" data-gpl-t="addManuallyShort" title="${GPL.t('addManually')}">${GPL.t('addManuallyShort')}</button>
                                </div>
                            </div>
                            <div id="gpl-chat-list"></div>
                        </div>
                        <div class="gpl-chat-view-container">
                            <div id="gpl-chat-header" class="gpl-chat-header" style="display: none;">
                                <div>
                                    <h2 id="gpl-chat-view-title" data-gpl-t="chatTitle">${GPL.t('chatTitle')}</h2>
                                    <span id="gpl-chat-view-date" class="gpl-chat-date" data-gpl-t="date">${GPL.t('date')}</span>
                                </div>
                                <button id="gpl-chat-fullscreen-btn" class="gpl-btn-icon" data-gpl-t-title="fullscreen" title="${GPL.t('fullscreen')}">${GPL.icons.fullscreen}</button>
                            </div>
                            <div id="gpl-chat-messages" class="gpl-chat-messages">
                                <div class="gpl-empty-message" data-gpl-t="selectChatToView">${GPL.t('selectChatToView')}</div>
                            </div>
                            <div id="gpl-chat-footer" style="display: none; padding: 15px; border-top: 1px solid var(--gpl-border-color); background: var(--gpl-item-bg-color); text-align: center;">
                                <button id="gpl-continue-chat-btn" class="gpl-btn gpl-btn-primary" data-gpl-t="continueChat" style="width: 100%; font-size: 14px; font-weight: bold;">${GPL.t('continueChat')}</button>
                            </div>
                        </div>
                    </div>
                    
                    <div id="gpl-import-md-modal" class="gpl-md-modal" style="display: none;">
                        <div class="gpl-md-modal-content">
                            <h3 id="gpl-import-md-title" data-gpl-t="addMarkdownTitle">${GPL.t('addMarkdownTitle')}</h3>
                            <textarea id="gpl-import-md-text" rows="10" data-gpl-t-placeholder="markdownPlaceholder" placeholder="${GPL.t('markdownPlaceholder')}" style="width: 100%; box-sizing: border-box; margin-bottom: 10px; font-family: monospace; direction: ltr; padding: 10px; border-radius: 8px; background: var(--gpl-secondary-color); color: var(--gpl-text-color); border: 1px solid var(--gpl-border-color);"></textarea>
                            <div style="display: flex; gap: 10px; justify-content: flex-end;">
                                <button id="gpl-cancel-md-btn" class="gpl-btn gpl-btn-secondary" data-gpl-t="cancel">${GPL.t('cancel')}</button>
                                <button id="gpl-save-md-btn" class="gpl-btn gpl-btn-primary" data-gpl-t="add">${GPL.t('add')}</button>
                            </div>
                        </div>
                    </div>
                </div>

                <div id="gpl-tab-settings" class="gpl-tab-content" style="display: none;">
                    <div class="gpl-settings-section" style="margin-top: 0; border-top: none;">
                        <h2 data-gpl-t="chatExportDefaults">${GPL.t('chatExportDefaults')}</h2>
                        <div class="gpl-settings-options">
                            <label class="gpl-radio-option" style="cursor: pointer; justify-content: flex-start;">
                                <input type="checkbox" id="gpl-setting-export-header" style="width: 18px; height: 18px; accent-color: #34a853;">
                                <span data-gpl-t="includeHeaderDefault">${GPL.t('includeHeaderDefault')}</span>
                            </label>
                            <label class="gpl-radio-option" style="cursor: pointer; justify-content: flex-start;">
                                <input type="checkbox" id="gpl-setting-export-dl" style="width: 18px; height: 18px; accent-color: #34a853;">
                                <span data-gpl-t="downloadDefault">${GPL.t('downloadDefault')}</span>
                            </label>
                            <label class="gpl-radio-option" style="cursor: pointer; justify-content: flex-start;">
                                <input type="checkbox" id="gpl-setting-export-lib" style="width: 18px; height: 18px; accent-color: #34a853;">
                                <span data-gpl-t="saveLibraryDefault">${GPL.t('saveLibraryDefault')}</span>
                            </label>
                        </div>
                    </div>
                    <div class="gpl-settings-section">
                        <h2 data-gpl-t="notificationDefaults">${GPL.t('notificationDefaults')}</h2>
                        <div class="gpl-settings-options">
                            <div class="gpl-radio-option" data-value="none">
                                <span class="gpl-radio-check"></span><span data-gpl-t="none">${GPL.t('none')}</span>
                            </div>
                            <div class="gpl-radio-option" data-value="notify">
                                <span class="gpl-radio-check"></span><span data-gpl-t="enableNotify">${GPL.t('enableNotify')}</span>
                            </div>
                            <div class="gpl-radio-option" data-value="alarm">
                                <span class="gpl-radio-check"></span><span data-gpl-t="enableAlarm">${GPL.t('enableAlarm')}</span>
                            </div>
                        </div>
                    </div>
                    <div class="gpl-settings-section">
                        <h2 data-gpl-t="langSettingsTitle">${GPL.t('langSettingsTitle')}</h2>
                        <div class="gpl-settings-options" style="flex-direction: row; gap: 20px;">
                            <label class="gpl-radio-option" style="cursor: pointer; justify-content: flex-start; flex-grow: 1;">
                                <input type="radio" name="gpl-lang-select" value="fa" id="gpl-lang-fa-opt" style="width: 18px; height: 18px; accent-color: #34a853;">
                                <span data-gpl-t="langPersian">${GPL.t('langPersian')}</span>
                            </label>
                            <label class="gpl-radio-option" style="cursor: pointer; justify-content: flex-start; flex-grow: 1;">
                                <input type="radio" name="gpl-lang-select" value="en" id="gpl-lang-en-opt" style="width: 18px; height: 18px; accent-color: #34a853;">
                                <span data-gpl-t="langEnglish">${GPL.t('langEnglish')}</span>
                            </label>
                        </div>
                    </div>
                    <div class="gpl-settings-section">
                        <h2 data-gpl-t="showLeaveMessageTitle">${GPL.t('showLeaveMessageTitle')}</h2>
                        <div class="gpl-settings-options">
                            <label class="gpl-radio-option" style="cursor: pointer; justify-content: flex-start;">
                                <input type="checkbox" id="gpl-setting-leave-message" style="width: 18px; height: 18px; accent-color: #34a853;">
                                <span data-gpl-t="showLeaveMessageTitle">${GPL.t('showLeaveMessageTitle')}</span>
                            </label>
                        </div>
                    </div>
                    <div class="gpl-settings-section">
                        <h2 data-gpl-t="customFontTitle">${GPL.t('customFontTitle')}</h2>
                        <div class="gpl-settings-options">
                            <input type="text" id="gpl-setting-custom-font" data-gpl-t-placeholder="customFontPlaceholder" placeholder="${GPL.t('customFontPlaceholder')}" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--gpl-border-color); background: var(--gpl-secondary-color); color: var(--gpl-text-color); font-family: inherit;">
                        </div>
                    </div>
                    <div class="gpl-import-export-section">
                        <h2 data-gpl-t="managePromptData">${GPL.t('managePromptData')}</h2>
                        <div class="gpl-import-export-buttons">
                            <button id="gpl-import-btn" class="gpl-btn gpl-btn-secondary">${GPL.icons.import} <span data-gpl-t="import">${GPL.t('import')}</span></button>
                            <button id="gpl-export-btn" class="gpl-btn gpl-btn-secondary">${GPL.icons.export} <span data-gpl-t="export">${GPL.t('export')}</span></button>
                            <input type="file" id="gpl-import-file-input" style="display: none;" accept="application/json,.json">
                        </div>
                    </div>
                    <div class="gpl-import-export-section">
                        <h2 data-gpl-t="manageChatData">${GPL.t('manageChatData')}</h2>
                        <div class="gpl-import-export-buttons" style="flex-wrap: wrap;">
                            <button id="gpl-export-chats-md-btn" class="gpl-btn gpl-btn-primary" style="flex-basis: 100%; display: inline-flex; align-items: center; justify-content: center; gap: 8px; font-weight: bold;">
                                ${GPL.icons.markdown} <span data-gpl-t="exportAllChatsMd">${GPL.t('exportAllChatsMd')}</span>
                            </button>
                            <button id="gpl-import-chats-json-btn" class="gpl-btn gpl-btn-secondary" style="flex: 1;">${GPL.icons.import} <span data-gpl-t="importJsonBackup">${GPL.t('importJsonBackup')}</span></button>
                            <button id="gpl-export-chats-json-btn" class="gpl-btn gpl-btn-secondary" style="flex: 1;">${GPL.icons.export} <span data-gpl-t="exportJsonBackup">${GPL.t('exportJsonBackup')}</span></button>
                            <input type="file" id="gpl-import-chats-file-input" style="display: none;" accept="application/json,.json">
                        </div>
                    </div>
                </div>
            </main>
            <div id="gpl-export-chats-modal" class="gpl-md-modal" style="display: none;">
                <div class="gpl-md-modal-content" style="max-width: 480px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; border-bottom: 1px solid var(--gpl-border-color); padding-bottom: 10px;">
                        <h3 id="gpl-export-chats-modal-title" data-gpl-t="exportChatsModalTitle" style="margin: 0; font-size: 1.1em;">${GPL.t('exportChatsModalTitle')}</h3>
                        <button id="gpl-close-export-chats-modal-btn" style="background: none; border: none; color: var(--gpl-secondary-text-color); cursor: pointer; font-size: 1.1em;">✖</button>
                    </div>
                    <p id="gpl-export-chats-modal-desc" style="color: var(--gpl-secondary-text-color); font-size: 13px; margin: 0 0 16px 0; line-height: 1.6;"></p>
                    
                    <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px;">
                        <button id="gpl-export-method-folder-btn" class="gpl-export-method-card">
                            <div class="gpl-export-method-title" data-gpl-t="exportMethodFolder">${GPL.t('exportMethodFolder')}</div>
                            <div class="gpl-export-method-desc" data-gpl-t="exportMethodFolderDesc">${GPL.t('exportMethodFolderDesc')}</div>
                        </button>
                        <button id="gpl-export-method-zip-btn" class="gpl-export-method-card">
                            <div class="gpl-export-method-title" data-gpl-t="exportMethodZip">${GPL.t('exportMethodZip')}</div>
                            <div class="gpl-export-method-desc" data-gpl-t="exportMethodZipDesc">${GPL.t('exportMethodZipDesc')}</div>
                        </button>
                    </div>

                    <div id="gpl-export-progress" style="display: none; margin-bottom: 15px; font-size: 13px; color: var(--gpl-primary-color); text-align: center; font-weight: bold;"></div>

                    <div style="display: flex; justify-content: flex-end;">
                        <button id="gpl-cancel-export-btn" class="gpl-btn gpl-btn-secondary" data-gpl-t="cancel" style="flex-grow: 0; min-width: 80px;">${GPL.t('cancel')}</button>
                    </div>
                </div>
            </div>
            <div class="gpl-developer-signature" style="margin-top: 20px; padding: 15px; text-align: center; border-top: 1px solid var(--gpl-border-color); font-size: 13px; color: var(--gpl-secondary-text-color);">
                <span id="gpl-dev-signature-text" data-gpl-t-html="devSignature">${GPL.t('devSignature')}</span>
                <div style="display: flex; justify-content: center; gap: 15px; margin-top: 10px;">
                    <a href="https://github.com/shayanfp" target="_blank" style="color: inherit; text-decoration: none; transition: color 0.2s;" onmouseover="this.style.color='var(--gpl-text-color)'" onmouseout="this.style.color='inherit'" title="GitHub">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                    </a>
                    <a id="gpl-dev-website-link" data-gpl-t-href="devWebsiteUrl" href="${GPL.t('devWebsiteUrl')}" target="_blank" style="color: inherit; text-decoration: none; transition: color 0.2s;" onmouseover="this.style.color='var(--gpl-text-color)'" onmouseout="this.style.color='inherit'" title="Personal Website">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
                    </a>
                    <a href="https://shayanweb.com" target="_blank" style="color: inherit; text-decoration: none; transition: color 0.2s;" onmouseover="this.style.color='var(--gpl-text-color)'" onmouseout="this.style.color='inherit'" title="ShayanWeb">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
                    </a>
                    <a href="https://www.linkedin.com/in/shayanfp" target="_blank" style="color: inherit; text-decoration: none; transition: color 0.2s;" onmouseover="this.style.color='var(--gpl-text-color)'" onmouseout="this.style.color='inherit'" title="LinkedIn">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                    </a>
                    <a href="https://x.com/shayanfpX" target="_blank" style="color: inherit; text-decoration: none; transition: color 0.2s;" onmouseover="this.style.color='var(--gpl-text-color)'" onmouseout="this.style.color='inherit'" title="Twitter / X">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4l11.733 16h4.267l-11.733 -16z"></path><path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"></path></svg>
                    </a>
                    <a href="https://instagram.com/shayanfpinsta" target="_blank" style="color: inherit; text-decoration: none; transition: color 0.2s;" onmouseover="this.style.color='var(--gpl-text-color)'" onmouseout="this.style.color='inherit'" title="Instagram">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
                    </a>
                </div>
            </div>
        </div>`;

        // Initialize element references
        promptList = document.getElementById('gpl-prompt-list');
        saveBtn = document.getElementById('gpl-save-btn');
        cancelEditBtn = document.getElementById('gpl-cancel-edit-btn');
        promptIdInput = document.getElementById('gpl-prompt-id');
        promptTitleInput = document.getElementById('gpl-prompt-title');
        promptTextInput = document.getElementById('gpl-prompt-text');

        chatListContainer = document.getElementById('gpl-chat-list');
        chatMessagesContainer = document.getElementById('gpl-chat-messages');
        chatHeader = document.getElementById('gpl-chat-header');
        chatViewTitle = document.getElementById('gpl-chat-view-title');
        chatViewDate = document.getElementById('gpl-chat-view-date');

        addChatBtn = document.getElementById('gpl-add-chat-btn');
        importMdModal = document.getElementById('gpl-import-md-modal');
        cancelMdBtn = document.getElementById('gpl-cancel-md-btn');
        saveMdBtn = document.getElementById('gpl-save-md-btn');
        importMdText = document.getElementById('gpl-import-md-text');

        chkExportHeader = document.getElementById('gpl-setting-export-header');
        chkExportDl = document.getElementById('gpl-setting-export-dl');
        chkExportLib = document.getElementById('gpl-setting-export-lib');

        const themeToggle = document.getElementById('gpl-theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                chrome.storage.local.get({ gpl_standalone_theme: 'dark' }, (data) => {
                    const newTheme = data.gpl_standalone_theme === 'dark' ? 'light' : 'dark';
                    chrome.storage.local.set({ gpl_standalone_theme: newTheme });
                    applyThemeCommon(newTheme);
                });
            });
        }

        const closeBtn = document.getElementById('gpl-close-modal-btn');
        if (closeBtn && isExtensionPopup) {
            closeBtn.addEventListener('click', GPL.toggleModal);
        }
        
        if (isExtensionPopup) {
            libraryModal.addEventListener('click', (e) => {
                if (e.target === libraryModal) {
                    if (window.getSelection().toString().trim().length === 0) {
                        GPL.toggleModal();
                    }
                }
            });
        }
        
        chrome.storage.local.get({ gpl_standalone_theme: 'dark' }, (data) => {
            applyThemeCommon(data.gpl_standalone_theme);
        });

        // Setup settings listeners
        if (chkExportHeader) chkExportHeader.addEventListener('change', (e) => chrome.storage.local.set({ gpl_export_include_header: e.target.checked }));
        if (chkExportDl) chkExportDl.addEventListener('change', (e) => chrome.storage.local.set({ gpl_export_download: e.target.checked }));
        if (chkExportLib) chkExportLib.addEventListener('change', (e) => chrome.storage.local.set({ gpl_export_save_library: e.target.checked }));

        chkLeaveMessage = document.getElementById('gpl-setting-leave-message');
        if (chkLeaveMessage) chkLeaveMessage.addEventListener('change', (e) => chrome.storage.local.set({ gpl_show_leave_message: e.target.checked }));

        txtCustomFont = document.getElementById('gpl-setting-custom-font');
        if (txtCustomFont) {
            let fontDebounce;
            txtCustomFont.addEventListener('input', (e) => {
                clearTimeout(fontDebounce);
                fontDebounce = setTimeout(() => {
                    chrome.storage.local.set({ gpl_custom_font: e.target.value.trim() });
                }, 500);
            });
        }

        const faRadio = document.getElementById('gpl-lang-fa-opt');
        const enRadio = document.getElementById('gpl-lang-en-opt');
        if (faRadio && enRadio) {
            const handleLangChange = (langVal) => {
                chrome.storage.local.set({ gpl_lang: langVal });
            };
            faRadio.addEventListener('change', () => handleLangChange('fa'));
            enRadio.addEventListener('change', () => handleLangChange('en'));
        }

        exportBtn = document.getElementById('gpl-export-btn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                if (prompts.length === 0) {
                    GPL.toast(GPL.t('libraryEmpty'), 'info');
                    return;
                }
                const blob = new Blob([JSON.stringify(prompts, null, 2)], { type: 'application/json;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `gemini-pro-tools-backup-${new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '')}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            });
        }

        importBtn = document.getElementById('gpl-import-btn');
        fileInput = document.getElementById('gpl-import-file-input');
        if (importBtn && fileInput) {
            importBtn.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', (event) => {
                const file = event.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = async (e) => {
                    try {
                        const importedPrompts = JSON.parse(e.target.result);
                        if (!Array.isArray(importedPrompts) || !importedPrompts.every(p => p.title && p.text)) {
                            throw new Error(GPL.t('invalidFileFormat'));
                        }
                        if (await GPL.confirm(GPL.t('confirmImport', { count: importedPrompts.length }))) {
                            const existingTexts = new Set(prompts.map(p => p.text));
                            const newPrompts = importedPrompts
                                .filter(p => !existingTexts.has(p.text))
                                .map((p, i) => ({ id: Date.now() + i, title: p.title, text: p.text }));
                            prompts = [...prompts, ...newPrompts];
                            savePrompts();
                            resetForm();
                            renderPrompts();
                            GPL.toast(GPL.t('importSuccess', { count: newPrompts.length }), 'success');
                        }
                    } catch (error) {
                        GPL.toast(GPL.t('errorPrefix') + error.message, 'error');
                    } finally {
                        event.target.value = '';
                    }
                };
                reader.readAsText(file, 'UTF-8');
            });
        }

        // Chat Export / Import setup
        const exportAllChatsBtn = document.getElementById('gpl-export-all-chats-btn');
        const exportChatsMdSettingsBtn = document.getElementById('gpl-export-chats-md-btn');
        const exportChatsJsonBtn = document.getElementById('gpl-export-chats-json-btn');
        const importChatsJsonBtn = document.getElementById('gpl-import-chats-json-btn');
        const importChatsFileInput = document.getElementById('gpl-import-chats-file-input');
        const closeExportChatsModalBtn = document.getElementById('gpl-close-export-chats-modal-btn');
        const cancelExportBtn = document.getElementById('gpl-cancel-export-btn');
        const exportMethodFolderBtn = document.getElementById('gpl-export-method-folder-btn');
        const exportMethodZipBtn = document.getElementById('gpl-export-method-zip-btn');
        const exportChatsModal = document.getElementById('gpl-export-chats-modal');

        if (exportAllChatsBtn) {
            exportAllChatsBtn.addEventListener('click', () => {
                ensureChatsLoaded(() => openExportChatsModal());
            });
        }

        if (exportChatsMdSettingsBtn) {
            exportChatsMdSettingsBtn.addEventListener('click', () => {
                ensureChatsLoaded(() => openExportChatsModal());
            });
        }

        if (closeExportChatsModalBtn) {
            closeExportChatsModalBtn.addEventListener('click', closeExportChatsModal);
        }

        if (cancelExportBtn) {
            cancelExportBtn.addEventListener('click', closeExportChatsModal);
        }

        if (exportChatsModal) {
            exportChatsModal.addEventListener('click', (e) => {
                if (e.target === exportChatsModal) closeExportChatsModal();
            });
        }

        if (exportMethodFolderBtn) {
            exportMethodFolderBtn.addEventListener('click', () => {
                ensureChatsLoaded(() => handleExportToFolder());
            });
        }

        if (exportMethodZipBtn) {
            exportMethodZipBtn.addEventListener('click', () => {
                ensureChatsLoaded(() => handleExportToZip());
            });
        }

        if (exportChatsJsonBtn) {
            exportChatsJsonBtn.addEventListener('click', () => {
                ensureChatsLoaded((chats) => {
                    if (chats.length === 0) {
                        GPL.toast(GPL.t('noChatsToExport'), 'info');
                        return;
                    }
                    const blob = new Blob([JSON.stringify(chats, null, 2)], { type: 'application/json;charset=utf-8' });
                    const dateStr = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
                    downloadBlob(blob, `gemini-pro-tools-chats-backup-${dateStr}.json`);
                });
            });
        }

        if (importChatsJsonBtn && importChatsFileInput) {
            importChatsJsonBtn.addEventListener('click', () => importChatsFileInput.click());
            importChatsFileInput.addEventListener('change', (event) => {
                const file = event.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = async (e) => {
                    try {
                        const importedChats = JSON.parse(e.target.result);
                        if (!Array.isArray(importedChats) || !importedChats.every(c => c && c.content)) {
                            throw new Error(GPL.t('invalidFileFormat'));
                        }
                        if (await GPL.confirm(GPL.t('confirmImportChats', { count: importedChats.length }))) {
                            ensureChatsLoaded((chats) => {
                                const existingContents = new Set(chats.map(c => c.content));
                                const newChats = importedChats
                                    .filter(c => !existingContents.has(c.content))
                                    .map((c, i) => ({
                                        id: Date.now() + i,
                                        title: c.title || GPL.t('manualChatTitle'),
                                        date: c.date || new Date().toISOString(),
                                        content: c.content
                                    }));
                                savedChats = [...chats, ...newChats];
                                chrome.storage.local.set({ gpl_markdown_chats: savedChats }, () => {
                                    loadAndRenderChats();
                                    GPL.toast(GPL.t('importChatsSuccess', { count: newChats.length }), 'success');
                                });
                            });
                        }
                    } catch (error) {
                        GPL.toast(GPL.t('errorPrefix') + error.message, 'error');
                    } finally {
                        event.target.value = '';
                    }
                };
                reader.readAsText(file, 'UTF-8');
            });
        }

        // Tab setup
        const tabBtns = document.querySelectorAll('.gpl-tab-btn');
        const tabContents = document.querySelectorAll('.gpl-tab-content');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.style.display = 'none');
                btn.classList.add('active');
                const targetId = `gpl-tab-${btn.dataset.tab}`;
                document.getElementById(targetId).style.display = 'block';

                if (btn.dataset.tab === 'chats') {
                    loadAndRenderChats();
                }
            });
        });

        // Chat manual MD importer setup
        if (addChatBtn) {
            addChatBtn.addEventListener('click', () => {
                const importMdTitle = document.getElementById('gpl-import-md-title');
                if (importMdTitle) importMdTitle.textContent = GPL.t('addMarkdownTitle');
                saveMdBtn.textContent = GPL.t('add');
                delete importMdModal.dataset.editingId;
                importMdText.value = '';
                importMdModal.style.display = 'flex';
                importMdText.focus();
            });
        }

        if (cancelMdBtn) {
            cancelMdBtn.addEventListener('click', () => {
                importMdModal.style.display = 'none';
            });
        }

        if (saveMdBtn) {
            saveMdBtn.addEventListener('click', () => {
                const content = importMdText.value.trim();
                if (!content) return;
                
                let title = GPL.t('manualChatTitle');
                const titleMatch = content.match(/# 📝 عنوان چت:\s*(.*)/) || content.match(/# 📝 Chat Title:\s*(.*)/);
                if (titleMatch) title = titleMatch[1].trim();

                const editingId = importMdModal.dataset.editingId;
                if (editingId) {
                    const index = savedChats.findIndex(c => c.id == editingId);
                    if (index !== -1) {
                        savedChats[index].content = content;
                        savedChats[index].title = title;
                    }
                    delete importMdModal.dataset.editingId;
                    saveMdBtn.textContent = GPL.t('add');
                } else {
                    const newChat = {
                        id: Date.now(),
                        title: title,
                        date: new Date().toISOString(),
                        content: content
                    };
                    savedChats.push(newChat);
                }
                
                chrome.storage.local.set({ gpl_markdown_chats: savedChats }, () => {
                    importMdModal.style.display = 'none';
                    loadAndRenderChats();
                });
            });
        }

        // Chat fullscreen and continue handlers
        const fullscreenBtn = document.getElementById('gpl-chat-fullscreen-btn');
        let isChatFullscreen = false;
        if (fullscreenBtn) {
            fullscreenBtn.addEventListener('click', () => {
                isChatFullscreen = !isChatFullscreen;
                const layout = document.querySelector('.gpl-chats-layout');
                const modalContent = document.querySelector('.gpl-modal-content');
                const modalHeader = document.querySelector('.gpl-modal-header');
                
                if (isChatFullscreen) {
                    layout.classList.add('gpl-fullscreen-active');
                    modalContent.classList.add('gpl-modal-fullscreen');
                    if(modalHeader) modalHeader.style.display = 'none';
                    if (!isExtensionPopup) {
                        document.body.style.overflow = 'hidden';
                        document.body.style.padding = '0';
                    }
                    fullscreenBtn.innerHTML = GPL.icons.minimize;
                    fullscreenBtn.title = GPL.t('exitFullscreen');
                } else {
                    layout.classList.remove('gpl-fullscreen-active');
                    modalContent.classList.remove('gpl-modal-fullscreen');
                    if(modalHeader) modalHeader.style.display = 'flex';
                    if (!isExtensionPopup) {
                        document.body.style.overflow = '';
                        document.body.style.padding = '40px 15px';
                    }
                    fullscreenBtn.innerHTML = GPL.icons.fullscreen;
                    fullscreenBtn.title = GPL.t('fullscreen');
                }
            });
        }

        const insertTextIntoEditor = (text) => {
            const editor = document.querySelector('.ql-editor') ||
                document.querySelector('[data-testid="prompt-input"]') ||
                document.querySelector('form [role="textbox"][contenteditable="true"]');
            if (!editor) return false;

            editor.focus();
            if (editor.classList.contains('ql-editor')) {
                editor.innerHTML = `<p>${GPL.escapeHTML(text).replace(/\n/g, '</p><p>')}</p>`;
                editor.dispatchEvent(new Event('input', { bubbles: true }));
                return true;
            }

            // New Gemini UI (React/contenteditable): execCommand preserves framework state
            try {
                const selection = window.getSelection();
                const range = document.createRange();
                range.selectNodeContents(editor);
                selection.removeAllRanges();
                selection.addRange(range);
                const inserted = document.execCommand('insertText', false, text);
                if (inserted) {
                    editor.dispatchEvent(new Event('input', { bubbles: true }));
                    return true;
                }
            } catch (err) {}

            // Fallback
            editor.innerHTML = `<p>${GPL.escapeHTML(text).replace(/\n/g, '</p><p>')}</p>`;
            editor.dispatchEvent(new InputEvent('input', { bubbles: true, data: text }));
            return true;
        };

        const continueBtn = document.getElementById('gpl-continue-chat-btn');
        if (continueBtn) {
            continueBtn.addEventListener('click', () => {
                if (isExtensionPopup) {
                    insertTextIntoEditor(currentLoadedChatContent);
                    GPL.toggleModal();
                } else {
                    navigator.clipboard.writeText(currentLoadedChatContent).then(() => {
                        const originalText = continueBtn.textContent;
                        continueBtn.textContent = GPL.t('copiedContinueChat');
                        setTimeout(() => continueBtn.textContent = originalText, 2500);
                    });
                }
            });
        }

        // Initialize state lists
        saveBtn.addEventListener('click', () => {
            const id = promptIdInput.value, title = promptTitleInput.value.trim(), text = promptTextInput.value.trim();
            if (!title || !text) return;
            if (id) {
                const index = prompts.findIndex(p => p.id == id);
                if (index !== -1) prompts[index] = { ...prompts[index], title, text };
            } else {
                prompts.unshift({ id: Date.now(), title, text });
            }
            savePrompts(); resetForm(); renderPrompts();
        });

        promptList.addEventListener('click', (e) => {
            const target = e.target.closest('button');
            if (!target) return;
            const item = target.closest('.gpl-prompt-item');
            if (!item) return;
            const id = parseInt(item.dataset.id, 10);
            if (isNaN(id)) return;
            const prompt = prompts.find(p => p.id === id);

            if (target.classList.contains('delete-btn')) {
                GPL.confirm(GPL.t('confirmDeletePrompt'), { danger: true, confirmText: GPL.t('delete') }).then((confirmed) => {
                    if (!confirmed) return;
                    prompts = prompts.filter(p => p.id !== id);
                    savePrompts();
                    renderPrompts();
                });
            } else if (target.classList.contains('edit-btn')) {
                if (!prompt) return;
                promptIdInput.value = prompt.id;
                promptTitleInput.value = prompt.title;
                promptTextInput.value = prompt.text;
                saveBtn.textContent = GPL.t('saveChanges');
                cancelEditBtn.style.display = 'inline-block';
                promptTitleInput.focus();
            } else if (target.classList.contains('use-btn')) {
                if (!prompt) return;
                if (isExtensionPopup) {
                    insertTextIntoEditor(prompt.text);
                    GPL.toggleModal();
                } else {
                    navigator.clipboard.writeText(prompt.text).then(() => {
                        const originalHTML = target.innerHTML;
                        target.innerHTML = `<span style="font-size: 11px; font-weight: bold;">${GPL.t('copied')}</span>`;
                        setTimeout(() => target.innerHTML = originalHTML, 2000);
                    });
                }
            }
        });

        cancelEditBtn.addEventListener('click', resetForm);

        // Load content
        loadAndRenderPrompts();
        loadAndApplyNotificationSetting();
    };

    GPL.toggleModal = function() {
        if (!document.getElementById('gemini-prompt-library-modal') || !document.querySelector('.gpl-modal-content')) {
            GPL.initCommon();
        }
        const modal = document.getElementById('gemini-prompt-library-modal');
        const isVisible = modal.classList.toggle('visible');
        if (isVisible) {
            if (!isExtensionPopup) {
                chrome.storage.local.get({ gpl_standalone_theme: 'dark' }, (data) => {
                    applyThemeCommon(data.gpl_standalone_theme);
                });
            }
            loadAndRenderPrompts();
            loadAndApplyNotificationSetting();
        }
    };

    GPL.updateLanguageUI = function() {
        const modal = document.getElementById('gemini-prompt-library-modal');
        if (!modal) return;
        
        if (GPL.currentLang === 'en') {
            modal.classList.add('gpl-lang-en');
            document.body.classList.add('gpl-lang-en');
            if (!isExtensionPopup) {
                document.documentElement.dir = 'ltr';
                document.documentElement.lang = 'en';
            }
        } else {
            modal.classList.remove('gpl-lang-en');
            document.body.classList.remove('gpl-lang-en');
            if (!isExtensionPopup) {
                document.documentElement.dir = 'rtl';
                document.documentElement.lang = 'fa';
            }
        }

        modal.querySelectorAll('[data-gpl-t]').forEach(el => {
            const key = el.getAttribute('data-gpl-t');
            el.textContent = GPL.t(key);
        });
        
        modal.querySelectorAll('[data-gpl-t-placeholder]').forEach(el => {
            const key = el.getAttribute('data-gpl-t-placeholder');
            el.placeholder = GPL.t(key);
        });

        modal.querySelectorAll('[data-gpl-t-title]').forEach(el => {
            const key = el.getAttribute('data-gpl-t-title');
            el.title = GPL.t(key);
        });

        modal.querySelectorAll('[data-gpl-t-html]').forEach(el => {
            const key = el.getAttribute('data-gpl-t-html');
            el.innerHTML = GPL.t(key);
        });

        modal.querySelectorAll('[data-gpl-t-href]').forEach(el => {
            const key = el.getAttribute('data-gpl-t-href');
            el.href = GPL.t(key);
        });

        loadAndRenderPrompts();
        
        const activeTabBtn = modal.querySelector('.gpl-tab-btn.active');
        if (activeTabBtn && activeTabBtn.dataset.tab === 'chats') {
            loadAndRenderChats();
        }
        
        loadAndApplyNotificationSetting();
    };

    // Private helpers
    function applyThemeCommon(theme) {
        if (isExtensionPopup) return;

        if (theme === 'light') {
            document.body.classList.remove('gpl-theme-active-dark');
            document.body.classList.add('gpl-theme-active-light');
            libraryModal.classList.add('gpl-light-theme');
        } else {
            document.body.classList.remove('gpl-theme-active-light');
            document.body.classList.add('gpl-theme-active-dark');
            libraryModal.classList.remove('gpl-light-theme');
        }
    }

    function loadAndRenderPrompts() {
        chrome.storage.local.get({ prompts: [] }, (data) => {
            prompts = data.prompts.sort((a, b) => b.id - a.id);
            renderPrompts();
        });
    }

    function renderPrompts() {
        if (!promptList) return;
        promptList.innerHTML = prompts.length === 0 ? `<p class="gpl-empty-message">${GPL.t('noPromptsSaved')}</p>` : '';
        prompts.forEach(prompt => {
            const item = document.createElement('div');
            item.className = 'gpl-prompt-item';
            item.dataset.id = prompt.id;
            item.innerHTML = `
                <div class="gpl-prompt-content"><strong class="gpl-prompt-title">${GPL.escapeHTML(prompt.title)}</strong><p class="gpl-prompt-preview">${GPL.escapeHTML(prompt.text.substring(0, 100))}...</p></div>
                <div class="gpl-prompt-actions">
                    <button class="gpl-btn-icon use-btn" title="${GPL.t('copyPrompt')}">${GPL.icons.use}</button>
                    <button class="gpl-btn-icon edit-btn" title="${GPL.t('edit')}">${GPL.icons.edit}</button>
                    <button class="gpl-btn-icon delete-btn" title="${GPL.t('delete')}">${GPL.icons.delete}</button>
                </div>`;
            promptList.appendChild(item);
        });
    }

    function savePrompts() { chrome.storage.local.set({ prompts }); }
    
    function resetForm() {
        if (promptIdInput) {
            promptIdInput.value = ''; promptTitleInput.value = ''; promptTextInput.value = '';
            saveBtn.textContent = GPL.t('saveNewPrompt'); cancelEditBtn.style.display = 'none';
        }
    }

    function loadAndApplyNotificationSetting() {
        chrome.storage.local.get({ 
            gpl_notification_setting: 'none',
            gpl_export_include_header: true,
            gpl_export_download: true,
            gpl_export_save_library: true,
            gpl_lang: 'fa',
            gpl_show_leave_message: true,
            gpl_custom_font: ""
        }, (data) => {
            const setting = data.gpl_notification_setting;
            document.querySelectorAll('.gpl-radio-option[data-value]').forEach(opt => {
                opt.classList.toggle('selected', opt.dataset.value === setting);
            });
            
            if (chkExportHeader) chkExportHeader.checked = data.gpl_export_include_header !== false;
            if (chkExportDl) chkExportDl.checked = data.gpl_export_download;
            if (chkExportLib) chkExportLib.checked = data.gpl_export_save_library;

            const chkLeaveMessage = document.getElementById('gpl-setting-leave-message');
            if (chkLeaveMessage) chkLeaveMessage.checked = data.gpl_show_leave_message;
            
            const txtCustomFont = document.getElementById('gpl-setting-custom-font');
            if (txtCustomFont) txtCustomFont.value = data.gpl_custom_font;

            const faRadio = document.getElementById('gpl-lang-fa-opt');
            const enRadio = document.getElementById('gpl-lang-en-opt');
            if (faRadio && enRadio) {
                if (data.gpl_lang === 'en') {
                    enRadio.checked = true;
                    enRadio.closest('.gpl-radio-option').classList.add('selected');
                    faRadio.closest('.gpl-radio-option').classList.remove('selected');
                } else {
                    faRadio.checked = true;
                    faRadio.closest('.gpl-radio-option').classList.add('selected');
                    enRadio.closest('.gpl-radio-option').classList.remove('selected');
                }
            }
        });
    }

    // --- Chat Export & Backup Helpers ---
    function ensureChatsLoaded(callback) {
        chrome.storage.local.get({ gpl_markdown_chats: [] }, (data) => {
            savedChats = (data.gpl_markdown_chats || []).sort((a, b) => b.id - a.id);
            if (callback) callback(savedChats);
        });
    }

    function makeCrcTable() {
        let c;
        const crcTable = [];
        for (let n = 0; n < 256; n++) {
            c = n;
            for (let k = 0; k < 8; k++) {
                c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1));
            }
            crcTable[n] = c;
        }
        return crcTable;
    }
    const crcTable = makeCrcTable();
    function crc32(buf) {
        let crc = 0 ^ (-1);
        for (let i = 0; i < buf.length; i++) {
            crc = (crc >>> 8) ^ crcTable[(crc ^ buf[i]) & 0xFF];
        }
        return (crc ^ (-1)) >>> 0;
    }

    function createZipBlob(files) {
        const encoder = new TextEncoder();
        const fileEntries = [];
        let offset = 0;

        const now = new Date();
        const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
        const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();

        for (const f of files) {
            const nameBytes = encoder.encode(f.name);
            const dataBytes = typeof f.content === 'string' ? encoder.encode(f.content) : f.content;
            const crc = crc32(dataBytes);
            const size = dataBytes.length;

            const localHeader = new Uint8Array(30 + nameBytes.length);
            const v = new DataView(localHeader.buffer);
            v.setUint32(0, 0x04034b50, true);
            v.setUint16(4, 20, true);
            v.setUint16(6, 0x0800, true); // UTF-8 filename flag
            v.setUint16(8, 0, true); // Compression: Store
            v.setUint16(10, dosTime, true);
            v.setUint16(12, dosDate, true);
            v.setUint32(14, crc, true);
            v.setUint32(18, size, true);
            v.setUint32(22, size, true);
            v.setUint16(26, nameBytes.length, true);
            v.setUint16(28, 0, true);
            localHeader.set(nameBytes, 30);

            fileEntries.push({
                nameBytes,
                dataBytes,
                crc,
                size,
                offset,
                localHeader,
                dosTime,
                dosDate
            });

            offset += localHeader.length + size;
        }

        const cdEntries = [];
        let cdSize = 0;
        for (const fe of fileEntries) {
            const cdHeader = new Uint8Array(46 + fe.nameBytes.length);
            const v = new DataView(cdHeader.buffer);
            v.setUint32(0, 0x02014b50, true);
            v.setUint16(4, 20, true);
            v.setUint16(6, 20, true);
            v.setUint16(8, 0x0800, true);
            v.setUint16(10, 0, true);
            v.setUint16(12, fe.dosTime, true);
            v.setUint16(14, fe.dosDate, true);
            v.setUint32(16, fe.crc, true);
            v.setUint32(20, fe.size, true);
            v.setUint32(24, fe.size, true);
            v.setUint16(28, fe.nameBytes.length, true);
            v.setUint16(30, 0, true);
            v.setUint16(32, 0, true);
            v.setUint16(34, 0, true);
            v.setUint16(36, 0, true);
            v.setUint32(38, 0, true);
            v.setUint32(42, fe.offset, true);
            cdHeader.set(fe.nameBytes, 46);

            cdEntries.push(cdHeader);
            cdSize += cdHeader.length;
        }

        const eocd = new Uint8Array(22);
        const v = new DataView(eocd.buffer);
        v.setUint32(0, 0x06054b50, true);
        v.setUint16(4, 0, true);
        v.setUint16(6, 0, true);
        v.setUint16(8, fileEntries.length, true);
        v.setUint16(10, fileEntries.length, true);
        v.setUint32(12, cdSize, true);
        v.setUint32(16, offset, true);
        v.setUint16(20, 0, true);

        const parts = [];
        for (const fe of fileEntries) {
            parts.push(fe.localHeader);
            parts.push(fe.dataBytes);
        }
        for (const cd of cdEntries) {
            parts.push(cd);
        }
        parts.push(eocd);

        return new Blob(parts, { type: 'application/zip' });
    }

    function downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function getSafeChatFileName(chat, index) {
        let title = (chat.title || '').trim();
        if (!title) {
            const match = (chat.content || '').match(/# 📝 عنوان چت:\s*(.*)/) || (chat.content || '').match(/# 📝 Chat Title:\s*(.*)/);
            if (match && match[1]) title = match[1].trim();
        }
        if (!title) title = `chat-${index + 1}`;
        // Remove Windows forbidden characters and control characters
        let safeTitle = title.replace(/[\\/:*?"<>|\r\n\t\x00-\x1f]/g, '_').trim();
        // Remove trailing dots and spaces (prohibited by Windows filesystems)
        safeTitle = safeTitle.replace(/[\s.]+$/, '');
        // Prevent Windows reserved device names (CON, PRN, AUX, NUL, COM1-9, LPT1-9)
        if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(safeTitle)) {
            safeTitle = `_${safeTitle}`;
        }
        if (!safeTitle) safeTitle = `chat-${index + 1}`;
        if (safeTitle.length > 80) {
            safeTitle = safeTitle.slice(0, 80).trim().replace(/[\s.]+$/, '');
        }

        let dateStr = '';
        if (chat.date) {
            const d = new Date(chat.date);
            if (!isNaN(d)) {
                dateStr = d.toISOString().slice(0, 10);
            }
        }
        return dateStr ? `${safeTitle} - ${dateStr}.md` : `${safeTitle}.md`;
    }

    function getUniqueFileName(fileName, existingNames) {
        if (!existingNames.has(fileName.toLowerCase())) {
            existingNames.add(fileName.toLowerCase());
            return fileName;
        }
        const extIndex = fileName.lastIndexOf('.');
        const base = extIndex !== -1 ? fileName.slice(0, extIndex) : fileName;
        const ext = extIndex !== -1 ? fileName.slice(extIndex) : '';
        let counter = 2;
        while (existingNames.has(`${base} (${counter})${ext}`.toLowerCase())) {
            counter++;
        }
        const unique = `${base} (${counter})${ext}`;
        existingNames.add(unique.toLowerCase());
        return unique;
    }

    function prepareChatFiles() {
        const existingNames = new Set();
        return savedChats.map((chat, idx) => {
            const baseFileName = getSafeChatFileName(chat, idx);
            const uniqueName = getUniqueFileName(baseFileName, existingNames);
            return {
                name: uniqueName,
                content: chat.content || ''
            };
        });
    }

    function openExportChatsModal() {
        if (!savedChats || savedChats.length === 0) {
            GPL.toast(GPL.t('noChatsToExport'), 'info');
            return;
        }
        const descEl = document.getElementById('gpl-export-chats-modal-desc');
        if (descEl) {
            descEl.textContent = GPL.t('exportChatsModalDesc', { count: savedChats.length });
        }
        const progressEl = document.getElementById('gpl-export-progress');
        if (progressEl) {
            progressEl.style.display = 'none';
            progressEl.textContent = '';
        }
        const modal = document.getElementById('gpl-export-chats-modal');
        if (modal) {
            modal.style.display = 'flex';
        }
    }

    function closeExportChatsModal() {
        const modal = document.getElementById('gpl-export-chats-modal');
        if (modal) modal.style.display = 'none';
    }

    async function handleExportToFolder() {
        if (!savedChats || savedChats.length === 0) return;
        
        if (!('showDirectoryPicker' in window)) {
            GPL.toast(GPL.t('folderPickerNotSupported'), 'warning', 4500);
            handleExportToZip();
            return;
        }

        let dirHandle;
        try {
            dirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });
        } catch (err) {
            if (err.name === 'AbortError') {
                return;
            }
            console.warn('showDirectoryPicker error:', err);
            GPL.toast(GPL.t('errorPrefix') + err.message, 'error');
            return;
        }

        const files = prepareChatFiles();
        const progressEl = document.getElementById('gpl-export-progress');
        if (progressEl) {
            progressEl.style.display = 'block';
        }

        try {
            for (let i = 0; i < files.length; i++) {
                if (progressEl) {
                    progressEl.textContent = GPL.t('savingFilesProgress', { current: i + 1, total: files.length });
                }
                const f = files[i];
                const fileHandle = await dirHandle.getFileHandle(f.name, { create: true });
                const writable = await fileHandle.createWritable();
                const blob = new Blob([f.content || ''], { type: 'text/markdown;charset=utf-8' });
                await writable.write(blob);
                await writable.close();
            }
            
            closeExportChatsModal();
            GPL.toast(GPL.t('exportChatsSuccessFolder', { count: files.length }), 'success');
        } catch (err) {
            console.error('Error writing files to directory:', err);
            GPL.toast(GPL.t('errorPrefix') + err.message, 'error');
        } finally {
            if (progressEl) {
                progressEl.style.display = 'none';
            }
        }
    }

    function handleExportToZip() {
        if (!savedChats || savedChats.length === 0) return;
        const files = prepareChatFiles();
        const zipBlob = createZipBlob(files);
        const dateStr = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
        downloadBlob(zipBlob, `gemini-chats-markdown-${dateStr}.zip`);
        closeExportChatsModal();
    }

    function downloadSingleChatMd(chat) {
        const fileName = getSafeChatFileName(chat, 0);
        const blob = new Blob([chat.content || ''], { type: 'text/markdown;charset=utf-8' });
        downloadBlob(blob, fileName);
    }

    function loadAndRenderChats() {
        chrome.storage.local.get({ gpl_markdown_chats: [] }, (data) => {
            savedChats = data.gpl_markdown_chats.sort((a, b) => b.id - a.id);
            renderChatList();
        });
    }

    function renderChatList() {
        if (!chatListContainer) return;
        chatListContainer.innerHTML = savedChats.length === 0 ? `<p class="gpl-empty-message">${GPL.t('noChatsSaved')}</p>` : '';
        savedChats.forEach(chat => {
            const item = document.createElement('div');
            item.className = 'gpl-chat-list-item';
            item.dataset.id = chat.id;
            
            const dateObj = new Date(chat.date);
            const dateStr = isNaN(dateObj) ? chat.date : dateObj.toLocaleString(GPL.currentLang === 'en' ? 'en-US' : 'fa-IR');

            item.innerHTML = `
                <div style="flex-grow: 1; min-width: 0;">
                    <div class="gpl-chat-list-title">${GPL.escapeHTML(chat.title)}</div>
                    <div class="gpl-chat-list-date">${dateStr}</div>
                </div>
                <div class="gpl-prompt-actions" style="margin-right: 10px; margin-left: 10px;">
                    <button class="gpl-btn-icon download-chat-btn" data-gpl-t-title="downloadChat" title="${GPL.t('downloadChat')}">${GPL.icons.export}</button>
                    <button class="gpl-btn-icon edit-chat-btn" title="${GPL.t('edit')}">${GPL.icons.edit}</button>
                    <button class="gpl-btn-icon delete-chat-btn" title="${GPL.t('delete')}">${GPL.icons.delete}</button>
                </div>
            `;
            
            item.addEventListener('click', (e) => {
                const targetBtn = e.target.closest('button');
                if (targetBtn) {
                    if (targetBtn.classList.contains('download-chat-btn')) {
                        downloadSingleChatMd(chat);
                        return;
                    } else if (targetBtn.classList.contains('delete-chat-btn')) {
                        GPL.confirm(GPL.t('confirmDeleteChat'), { danger: true, confirmText: GPL.t('delete') }).then((confirmed) => {
                            if (!confirmed) return;
                            savedChats = savedChats.filter(c => c.id !== chat.id);
                            chrome.storage.local.set({ gpl_markdown_chats: savedChats }, () => {
                                renderChatList();
                                chatMessagesContainer.innerHTML = `<div class="gpl-empty-message">${GPL.t('selectChatToView')}</div>`;
                                chatHeader.style.display = 'none';
                                document.getElementById('gpl-chat-footer').style.display = 'none';
                            });
                        });
                    } else if (targetBtn.classList.contains('edit-chat-btn')) {
                        const importMdTitle = document.getElementById('gpl-import-md-title');
                        if (importMdTitle) importMdTitle.textContent = GPL.t('editMarkdownTitle');
                        importMdText.value = chat.content;
                        importMdModal.dataset.editingId = chat.id;
                        saveMdBtn.textContent = GPL.t('saveChanges');
                        importMdModal.style.display = 'flex';
                        importMdText.focus();
                    }
                    return;
                }

                document.querySelectorAll('.gpl-chat-list-item').forEach(el => el.classList.remove('active'));
                item.classList.add('active');
                renderChatView(chat);
            });
            
            chatListContainer.appendChild(item);
        });
    }

    function parseMarkdownChat(markdownText) {
        const userMarker = '### 👤 THE_User:';
        const aiMarker = '### 🤖 THE_AI:';
        
        let title = GPL.t('chatTitle');
        let date = "";
        
        const titleMatch = markdownText.match(/# 📝 عنوان چت:\s*(.*)/) || markdownText.match(/# 📝 Chat Title:\s*(.*)/);
        if (titleMatch) title = titleMatch[1].trim();
        
        const dateMatch = markdownText.match(/\*تاریخ:\s*(.*)\*/) || markdownText.match(/\*Date:\s*(.*)\*/);
        if (dateMatch) date = dateMatch[1].trim();

        const messages = [];
        const regex = /(### 👤 THE_User:|### 🤖 THE_AI:)/g;
        let match;
        let lastIndex = 0;
        let lastRole = null;
        
        const headerEndIndex = markdownText.indexOf('---');
        if (headerEndIndex !== -1) {
            lastIndex = headerEndIndex + 3;
            regex.lastIndex = lastIndex;
        }

        while ((match = regex.exec(markdownText)) !== null) {
            if (lastRole !== null) {
                const content = markdownText.substring(lastIndex, match.index).trim();
                const cleanContent = content.replace(/---$/, '').trim();
                if (cleanContent) {
                    messages.push({ role: lastRole, content: cleanContent });
                }
            }
            lastRole = match[0] === userMarker ? 'user' : 'ai';
            lastIndex = regex.lastIndex;
        }
        
        if (lastRole !== null) {
            let content = markdownText.substring(lastIndex).trim();
            content = content.replace(/---$/, '').trim();
            if (content) {
                messages.push({ role: lastRole, content: content });
            }
        }
        
        if (messages.length === 0) {
            messages.push({ role: 'ai', content: markdownText });
        }

        return { title, date, messages };
    }

    function renderChatView(chat) {
        const parsed = parseMarkdownChat(chat.content);
        currentLoadedChatContent = chat.content;
        
        chatViewTitle.textContent = parsed.title;
        chatViewDate.textContent = parsed.date;
        chatHeader.style.display = 'flex';
        document.getElementById('gpl-chat-footer').style.display = 'block';
        
        chatMessagesContainer.innerHTML = '';
        
        parsed.messages.forEach(msg => {
            const bubble = document.createElement('div');
            bubble.className = `gpl-message-bubble ${msg.role === 'user' ? 'gpl-message-user' : 'gpl-message-ai'}`;
            
            if (msg.role === 'user') {
                const lines = msg.content.split('\n');
                if (lines.length > 5) {
                    const shortText = lines.slice(0, 5).join('\n');
                    const textContainer = document.createElement('div');
                    textContainer.className = 'gpl-user-msg-text';
                    textContainer.textContent = shortText + '\n...';
                    
                    const firstLetterMatch = msg.content.match(/[a-zA-Zا-یآپچژ]/);
                    if (firstLetterMatch && /[a-zA-Z]/.test(firstLetterMatch[0])) {
                        textContainer.style.direction = 'ltr';
                        textContainer.style.textAlign = 'left';
                    }
                    
                    const toggleBtn = document.createElement('button');
                    toggleBtn.className = 'gpl-read-more-btn';
                    toggleBtn.textContent = GPL.t('showFullTextSent');
                    let isExpanded = false;
                    toggleBtn.onclick = () => {
                        isExpanded = !isExpanded;
                        if (isExpanded) {
                            textContainer.textContent = msg.content;
                            toggleBtn.textContent = GPL.t('close');
                        } else {
                            textContainer.textContent = shortText + '\n...';
                            toggleBtn.textContent = GPL.t('showFullTextSent');
                        }
                    };
                    bubble.appendChild(textContainer);
                    bubble.appendChild(toggleBtn);
                } else {
                    const textContainer = document.createElement('div');
                    textContainer.className = 'gpl-user-msg-text';
                    textContainer.textContent = msg.content;
                    const firstLetterMatch = msg.content.match(/[a-zA-Zا-یآپچژ]/);
                    if (firstLetterMatch && /[a-zA-Z]/.test(firstLetterMatch[0])) {
                        textContainer.style.direction = 'ltr';
                        textContainer.style.textAlign = 'left';
                    }
                    bubble.appendChild(textContainer);
                }
            } else {
                if (typeof marked !== 'undefined') {
                    let text = msg.content;
                    const mathBlocks = [];
                    
                    text = text.replace(/\$\$([\s\S]+?)\$\$/g, (match) => {
                        mathBlocks.push(match);
                        return `@@@MATHBLOCK${mathBlocks.length - 1}@@@`;
                    });
                    text = text.replace(/\$([^\n$]+?)\$/g, (match) => {
                        mathBlocks.push(match);
                        return `@@@MATHBLOCK${mathBlocks.length - 1}@@@`;
                    });

                    let html = marked.parse(text);
                    if (typeof DOMPurify !== 'undefined') {
                        html = DOMPurify.sanitize(html);
                    }

                    mathBlocks.forEach((block, i) => {
                        const escapedBlock = block.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                        html = html.replace(`@@@MATHBLOCK${i}@@@`, escapedBlock);
                    });

                    bubble.innerHTML = html;
                    
                    if (typeof renderMathInElement !== 'undefined') {
                        try {
                            renderMathInElement(bubble, {
                                delimiters: [
                                    {left: '$$', right: '$$', display: true},
                                    {left: '$', right: '$', display: false},
                                    {left: '\\(', right: '\\)', display: false},
                                    {left: '\\[', right: '\\]', display: true}
                                ],
                                throwOnError: false
                            });
                        } catch (e) {
                            console.error('KaTeX render error:', e);
                        }
                    }
                } else {
                    bubble.textContent = msg.content;
                }
                
                const firstLetterMatch = msg.content.match(/[a-zA-Zا-یآپچژ]/);
                if (firstLetterMatch && /[a-zA-Z]/.test(firstLetterMatch[0])) {
                    bubble.style.direction = 'ltr';
                    bubble.style.textAlign = 'left';
                }
            }
            
            chatMessagesContainer.appendChild(bubble);
        });
    }

    // Settings storage listener for sync inside settings tab
    document.addEventListener('click', (e) => {
        const targetOption = e.target.closest('.gpl-radio-option[data-value]');
        if (targetOption) {
            const value = targetOption.dataset.value;
            chrome.storage.local.set({ gpl_notification_setting: value }, () => {
                loadAndApplyNotificationSetting();
            });
        }
    });

    // Auto-instantiate in standalone page
    if (!isExtensionPopup) {
        document.addEventListener('DOMContentLoaded', () => {
            GPL.loadLanguageAndInit(() => {
                GPL.initCommon();
            });
        });
    }

    // Sync state changes across tabs
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'local' && changes.gpl_lang) {
            GPL.currentLang = changes.gpl_lang.newValue;
            GPL.updateLanguageUI();
        }
    });

})();
