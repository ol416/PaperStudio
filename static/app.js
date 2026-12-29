      const CONFIG = {
        DPI: 96,
        MM_TO_PX: 3.7795,
        PT_TO_PX: 1.3333,
        SIZES: {
          A3: {
            w: 297,
            h: 420,
          },
          A4: {
            w: 210,
            h: 297,
          },
          A5: {
            w: 148,
            h: 210,
          },
          B4: {
            w: 250,
            h: 353,
          },
          B5: {
            w: 176,
            h: 250,
          },
          Letter: {
            w: 215.9,
            h: 279.4,
          },
          Legal: {
            w: 215.9,
            h: 355.6,
          },
          "16开": {
            w: 210,
            h: 285,
          },
          "32开": {
            w: 185,
            h: 260,
          },
          方纸: {
            w: 230,
            h: 230,
          },
        },
      };
      const CUSTOM_PROPS = [
        "id",
        "selectable",
        "evented",
        "lockMovementX",
        "lockMovementY",
        "isGrid",
        "excludeFromExport",
        "isSmartRect",
        "cornerConfig",
        "isTable",
        "tableData",
        "isVertical",
        "dataBinding",
        "printBackground",
        "isBarcode",
        "barcodeConfig",
        "isDynamicDate",
        "dateConfig",
        "isDynamicPageNum",
        "pageConfig",
        "isSerialNumber",
        "serialConfig",
        "prefix",
        "suffix",
        "rawContent",
        "sharedId",
        "refId",
        "prefixRaw",
        "suffixRaw",
        "syncMode",
        "imgDirId",
        "imgDirName",
        "batchInstanceId",
        "templateObjectId",
        "batchLabelOrigin",
      ];
      const DATE_FMT_OPTS = [
        {
          l: "2024-01-30",
          v: "YYYY-MM-DD",
        },
        {
          l: "2024/01/30",
          v: "YYYY/MM/DD",
        },
        {
          l: "2024.01.30",
          v: "YYYY.MM.DD",
        },
        {
          l: "20240130",
          v: "YYYYMMDD",
        },
        {
          l: "01-30",
          v: "MM-DD",
        },
        {
          l: "01/30",
          v: "MM/DD",
        },

        {
          l: "2024年01月30日",
          v: "YYYY年MM月DD日",
        },
        {
          l: "2024年01月",
          v: "YYYY年MM月",
        },
        {
          l: "01月30日",
          v: "MM月DD日",
        },
        {
          l: "2024年",
          v: "YYYY年",
        },

        {
          l: "30/01/2024 (日月年)",
          v: "DD/MM/YYYY",
        },
        {
          l: "01/30/2024 (月日年)",
          v: "MM/DD/YYYY",
        },
        {
          l: "30-01-2024",
          v: "DD-MM-YYYY",
        },

        {
          l: "2024 (仅年)",
          v: "YYYY",
        },
        {
          l: "2024年",
          v: "YYYY年",
        },
        {
          l: "01 (仅月)",
          v: "MM",
        },
        {
          l: "01月",
          v: "MM月",
        },
        {
          l: "30 (仅日)",
          v: "DD",
        },
        {
          l: "30日",
          v: "DD日",
        },
      ];
      const TIME_FMT_OPTS = [
        {
          l: "14:30:59",
          v: "HH:mm:ss",
        },
        {
          l: "14:30",
          v: "HH:mm",
        },
        {
          l: "14-30-59",
          v: "HH-mm-ss",
        },
        {
          l: "14.30.59",
          v: "HH.mm.ss",
        },
        {
          l: "143059",
          v: "HHmmss",
        },

        {
          l: "02:30:59 PM",
          v: "h:mm:ss A",
        },
        {
          l: "02:30 PM",
          v: "h:mm A",
        },
        {
          l: "PM 02:30",
          v: "A h:mm",
        },
        {
          l: "2:30 (无AM/PM)",
          v: "h:mm",
        },

        {
          l: "14时30分59秒",
          v: "HH时mm分ss秒",
        },
        {
          l: "14时30分",
          v: "HH时mm分",
        },
        {
          l: "30分59秒",
          v: "mm分ss秒",
        },
        {
          l: "14点30分",
          v: "HH点mm分",
        },

        {
          l: "14 (仅时-24)",
          v: "HH",
        },
        {
          l: "14时",
          v: "HH时",
        },
        {
          l: "2 (仅时-12)",
          v: "h",
        },
        {
          l: "30 (仅分)",
          v: "mm",
        },
        {
          l: "30分",
          v: "mm分",
        },
        {
          l: "59 (仅秒)",
          v: "ss",
        },
        {
          l: "59秒",
          v: "ss秒",
        },
      ];
      const Utils = {
        mm2px: (mm) => mm * CONFIG.MM_TO_PX,
        px2mm: (px) => px / CONFIG.MM_TO_PX,
        pt2px: (pt) => Math.round(pt * CONFIG.PT_TO_PX),
        px2pt: (px) => Math.round(px / CONFIG.PT_TO_PX),

        generateUniqueId: () => `handle_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`,

        // 把任意值转成可安全拼进 HTML 的文本
        escapeHtml: (value) =>
          String(value ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#39;"),

        _toastRecent: new Map(),
        toast: (text, type = "info") => {
          // 同一错误/警告在短时间内合并，避免异步任务重复失败时堆满右上角；完成提示和普通信息照常显示。
          const normalizedType = type === "error" || type === "success" || type === "warning" ? type : "info";
          const now = Date.now();
          if (normalizedType === "error" || normalizedType === "warning") {
            const key = normalizedType + ":" + String(text);
            const recent = Utils._toastRecent;
            for (const [entryKey, at] of recent) {
              if (now - at > 3000) recent.delete(entryKey);
            }
            if (recent.has(key)) return false;
            recent.set(key, now);
          }
          const bg =
            normalizedType === "error"
              ? "linear-gradient(to right, #ff5f6d, #ffc371)"
              : normalizedType === "warning"
                ? "linear-gradient(to right, #b45309, #d97706)"
                : normalizedType === "success"
                  ? "linear-gradient(to right, #00b09b, #96c93d)"
                  : "#333";
          Toastify({
            text,
            duration: 3000,
            selector: "canvasToastContainer",
            gravity: "top",
            position: "right",
            style: {
              background: bg,
              pointerEvents: "none",
              borderRadius: "8px",
              fontSize: "12px",
              boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            },
          }).showToast();
          return true;
        },

        throttle: (func, limit) => {
          let inThrottle;
          return function () {
            const args = arguments,
              context = this;
            if (!inThrottle) {
              func.apply(context, args);
              inThrottle = true;
              setTimeout(() => (inThrottle = false), limit);
            }
          };
        },

        formatDate: function (date, unusedFormat, config) {
          if (!config) return date.toLocaleString();
          let targetDate = new Date(date);
          if (config.offsetDays) {
            targetDate.setDate(targetDate.getDate() + (parseInt(config.offsetDays) || 0));
          }
          if (config.offsetMinutes) {
            targetDate.setMinutes(targetDate.getMinutes() + (parseInt(config.offsetMinutes) || 0));
          }

          let formatString = "";
          if (config.showDate) formatString += config.dateFormat || "YYYY-MM-DD";
          if (config.showDate && config.showTime) formatString += " ";
          if (config.showTime) formatString += config.timeFormat || "HH:mm:ss";
          if (!formatString) return "";
          const parts = {
            YYYY: targetDate.getFullYear(),
            MM: String(targetDate.getMonth() + 1).padStart(2, "0"),
            DD: String(targetDate.getDate()).padStart(2, "0"),
            HH: String(targetDate.getHours()).padStart(2, "0"),
            mm: String(targetDate.getMinutes()).padStart(2, "0"),
            ss: String(targetDate.getSeconds()).padStart(2, "0"),
            h: String(targetDate.getHours() % 12 || 12),
            A: targetDate.getHours() >= 12 ? "PM" : "AM",
          };
          let result = formatString;
          Object.keys(parts).forEach((key) => {
            result = result.replace(new RegExp(key, "g"), parts[key]);
          });
          return result;
        },

        generateSmartRectPath: (w, h, r, style) => {
          const maxR = Math.min(w, h) / 2;
          const tl = Math.min(r.tl, maxR),
            tr = Math.min(r.tr, maxR),
            br = Math.min(r.br, maxR),
            bl = Math.min(r.bl, maxR);
          let path = `M ${tl} 0 L ${w - tr} 0 `;
          if (style === "round") {
            path += tr > 0 ? `A ${tr} ${tr} 0 0 1 ${w} ${tr} ` : `L ${w} 0 `;
            path += `L ${w} ${h - br} `;
            path += br > 0 ? `A ${br} ${br} 0 0 1 ${w - br} ${h} ` : `L ${w} ${h} `;
            path += `L ${bl} ${h} `;
            path += bl > 0 ? `A ${bl} ${bl} 0 0 1 0 ${h - bl} ` : `L 0 ${h} `;
            path += `L 0 ${tl} `;
            path += tl > 0 ? `A ${tl} ${tl} 0 0 1 ${tl} 0 ` : `L 0 0 `;
          } else {
            path += `L ${w} ${tr} L ${w} ${h - br} L ${w - br} ${h} L ${bl} ${h} L 0 ${h - bl} L 0 ${tl} L ${tl} 0 `;
          }
          return path + "Z";
        },

        clipLine: (x1, y1, x2, y2, left, top, right, bottom) => {
          let t0 = 0.0,
            t1 = 1.0;
          const dx = x2 - x1;
          const dy = y2 - y1;
          const p = [-dx, dx, -dy, dy];
          const q = [x1 - left, right - x1, y1 - top, bottom - y1];
          for (let i = 0; i < 4; i++) {
            if (p[i] === 0) {
              if (q[i] < 0) return null;
            } else {
              const t = q[i] / p[i];
              if (p[i] < 0) {
                if (t > t1) return null;
                if (t > t0) t0 = t;
              } else {
                if (t < t0) return null;
                if (t < t1) t1 = t;
              }
            }
          }

          if (t0 > t1) return null;
          return {
            x1: x1 + t0 * dx,
            y1: y1 + t0 * dy,
            x2: x1 + t1 * dx,
            y2: y1 + t1 * dy,
          };
        },
      };
      const App = {
        canvas: null,
        state: {
          currentPaper: {
            ...CONFIG.SIZES["A4"],
          },
          baseWidth: 0,
          baseHeight: 0,
          alignToCanvas: true,
          zoom: 1,
          isPanning: false,
          clipboard: null,
          pasteCount: 0,
          selectionQueue: [],
          localFontsLoaded: false,
          hasUnsavedChanges: false,
          editingBackground: false,
          drawMode: false,
          drawColor: "#000000",
          drawWidth: 3,
          printCurrentOnly: false,
          isReplacingObject: false,
          dataSource: {
            fileHandle: null,
            fileHandleId: null,
            sourceKind: "",
            datasetId: "",
            fileName: "",
            workbook: null,
            sheetNames: [],
            currentSheet: "",
            data: [],
            headers: [],
            isActive: false,
            currentDataIndex: 0,
            copyField: "",
            identityField: "",
            printRows: null,
            imgDirHandle: null,
            imgDirId: null,
            isRequestingPerm: false,
            imgDirCache: {},
            isUnavailable: false,
            unavailableReason: "",
          },
          batch: {
            formatVersion: 2,
            templateId: "",
            templateRevision: 0,
            templateData: null,
            identity: { sheet: "", field: "" },
            activeInstanceId: "",
            activePageIndex: 0,
            instances: [],
            pendingLegacy: null,
          },
          label: {
            mode: "design",
            designContent: null,
          },
        },

        init: function () {
          Coloris({
            el: "#floatBgInput",
            theme: "polaroid",
            themeMode: "light",
            alpha: true,
            format: "hex",
            wrap: false,
            swatches: ["#ffffff", "#666666", "#e11d48", "#2563eb", "#16a34a", "transparent"],
          });
          this.canvas = new fabric.Canvas("paperCanvas", {
            backgroundColor: "#fff",
            preserveObjectStacking: true,
            selection: true,
            enableRetinaScaling: true,
            fireRightClick: true,
            stopContextMenu: true,
            defaultCursor: "default",
            hoverCursor: "move",
          });
          fabric.Object.prototype.set({
            borderColor: "#3b82f6",
            borderScaleFactor: 1.5,
            cornerColor: "white",
            cornerStrokeColor: "#3b82f6",
            borderOpacityWhenMoving: 1,
            cornerSize: 8,
            transparentCorners: false,
            centeredScaling: false,
            uniformScaling: false,
            uniScaleKey: "shiftKey",
            objectCaching: false,
            noScaleCache: false,
            // Keep outlines and dash patterns in document units when an object is stretched.
            // Fabric otherwise applies scaleX/scaleY to both, causing uneven line widths and dashes.
            strokeUniform: true,
          });
          const rotateImg = new Image();
          rotateImg.src = "./static/rotate.png";
          function renderRotationControl(ctx, left, top, styleOverride, fabricObject) {
            if (fabricObject.__corner !== this.name) return;
            const size = this.cornerSize;
            ctx.save();
            ctx.translate(left, top);
            ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle));
            const cornerAngleAdjustment = {
              mtr_tr: 0,
              mtr_br: 90,
              mtr_bl: 180,
              mtr_tl: 270,
            };
            const adjustment = cornerAngleAdjustment[this.name] || 0;
            ctx.rotate(fabric.util.degreesToRadians(adjustment));
            if (rotateImg.complete) {
              ctx.drawImage(rotateImg, -size / 2, -size / 2, size, size);
            } else {
              ctx.beginPath();
              ctx.arc(0, 0, size / 2, 0, 2 * Math.PI);
              ctx.fillStyle = "#ccc";
              ctx.fill();
            }
            ctx.restore();
          }

          function createRotationControl(x, y, name) {
            const offsetDist = 5;
            return new fabric.Control({
              name: name,
              x: x,
              y: y,
              offsetX: x * offsetDist * 2.5,
              offsetY: y * offsetDist * 2.5,
              actionHandler: fabric.controlsUtils.rotationWithSnapping,
              actionName: "rotate",
              cursorStyle: "none",
              render: renderRotationControl,
              cornerSize: 24,
              withConnection: false,
            });
          }

          const applyCustomRotationControls = (controlsConfig) => {
            controlsConfig.mtr_tl = createRotationControl(-0.5, -0.5, "mtr_tl");
            controlsConfig.mtr_tr = createRotationControl(0.5, -0.5, "mtr_tr");
            controlsConfig.mtr_bl = createRotationControl(-0.5, 0.5, "mtr_bl");
            controlsConfig.mtr_br = createRotationControl(0.5, 0.5, "mtr_br");
            delete controlsConfig.mtr;
          };
          applyCustomRotationControls(fabric.Object.prototype.controls);
          applyCustomRotationControls(fabric.Textbox.prototype.controls);
          const baseRenderTextbox = fabric.Textbox.prototype._renderTextLine;
          const baseRenderIText = fabric.IText.prototype._renderTextLine;
          function renderJustifiedTextLine(baseMethod, method, ctx, line, left, top, lineIndex) {
            const isLastLine = lineIndex === this._textLines.length - 1;
            if (this.textAlign !== "justify" || isLastLine || this.isVertical) {
              return baseMethod.call(this, method, ctx, line, left, top, lineIndex);
            }

            const characters = line;
            if (characters.length <= 1) {
              return baseMethod.call(this, method, ctx, line, left, top, lineIndex);
            }

            if (!this.__charBounds || !this.__charBounds[lineIndex]) {
              return baseMethod.call(this, method, ctx, line, left, top, lineIndex);
            }

            let actualLineWidth = 0;
            for (let i = 0; i < characters.length; i++) {
              const charBox = this.__charBounds[lineIndex][i];
              if (charBox) actualLineWidth += charBox.width;
            }

            const targetWidth = this.width;
            const totalSpace = targetWidth - actualLineWidth;
            if (totalSpace < 0) {
              return baseMethod.call(this, method, ctx, line, left, top, lineIndex);
            }

            const spacePerChar = totalSpace / (characters.length - 1);
            let currentLeft = left;
            for (let i = 0; i < characters.length; i++) {
              const char = characters[i];
              this._renderChar(method, ctx, lineIndex, i, char, currentLeft, top);
              const charBox = this.__charBounds[lineIndex][i];
              const charWidth = charBox ? charBox.width : 0;
              currentLeft += charWidth + spacePerChar;
            }
          }
          fabric.Textbox.prototype._renderTextLine = function (method, ctx, line, left, top, lineIndex) {
            renderJustifiedTextLine.call(this, baseRenderTextbox, method, ctx, line, left, top, lineIndex);
          };
          fabric.IText.prototype._renderTextLine = function (method, ctx, line, left, top, lineIndex) {
            renderJustifiedTextLine.call(this, baseRenderIText, method, ctx, line, left, top, lineIndex);
          };
          // 混排换行：开启 keepWordsIntact 时，中文可逐字换行、英文单词保持完整，
          // 并在可断行处插入零宽空格（U+200B）以便两端对齐时仍能拉伸汉字间距。
          // 注意：该逻辑需同时覆盖 Textbox（段落/数据/表格文本）与 Text/IText
          // （addText 创建的普通文本），否则普通文本对象上的“保留完整单词”将不生效。
          (function () {
            const baseWrapLineBox = fabric.Textbox.prototype._wrapLine;
            const baseWrapLineText = fabric.Text.prototype._wrapLine;
            const CJK_RE = /[　-〿぀-ヿ㐀-䶿一-鿿豈-﫿！-￯]/;
            const SPACE_RE = /[ \t\r]/;
            const ZWSP = "​";
            const EXTRA_TOOBJECT_PROPS = [
              "keepWordsIntact",
              "isParagraph",
              "fitMode",
              "paragraphSizeMode",
              "paragraphOverflow",
              "textVAlign",
              "fixedWidth",
              "fixedHeight",
              "baseFontSize",
            ];

            function tokenizeLine(text) {
              const graphemes = fabric.util.string.graphemeSplit(text);
              const tokens = [];
              const seps = [];
              let buf = "";
              let spacePending = false;
              const flush = () => {
                if (buf) {
                  tokens.push(buf);
                  seps.push(spacePending ? " " : "​");
                  spacePending = false;
                  buf = "";
                }
              };
              for (let k = 0; k < graphemes.length; k++) {
                const g = graphemes[k];
                if (SPACE_RE.test(g)) {
                  flush();
                  spacePending = true;
                } else if (CJK_RE.test(g)) {
                  flush();
                  tokens.push(g);
                  seps.push(spacePending ? " " : "​");
                  spacePending = false;
                } else {
                  buf += g;
                }
              }
              flush();
              if (tokens.length) seps[0] = "";
              return { tokens, seps };
            }

            function makeWrapLine(baseWrapLine) {
              return function (text, lineIndex, desiredWidth, reservedSpace) {
                if (!this.keepWordsIntact) {
                  if (baseWrapLine) {
                    return baseWrapLine.call(this, text, lineIndex, desiredWidth, reservedSpace);
                  }
                  // 兜底：缺少基类实现时（理论上不会发生）仍按“保留完整单词”处理，
                  // 避免未定义函数导致整个文本对象初始化崩溃。
                }
                const r = reservedSpace || 0;
              const m = this._getWidthOfCharSpacing();
              const { tokens, seps } = tokenizeLine(text);
              const nv = tokens.length;
              const c = [];
              if (nv === 0) {
                c.push([]);
                return c;
              }
              let o = 0;
              let h = [];
              let u = 0;
              let g = 0;
              let p = true;
              let i = desiredWidth - r;
              for (let v = 0; v < nv; v++) {
                const tok = tokens[v];
                const n = fabric.util.string.graphemeSplit(tok);
                const s = this._measureWord(n, lineIndex, u);
                u += n.length;
                const sep = seps[v];
                const hasSep = sep === " " || sep === ZWSP;
                const f = hasSep ? sep : "";
                const d = hasSep ? this._measureWord([f], lineIndex, u) : 0;
                if (i < (o += d + s - m) && !p) {
                  c.push(h);
                  h = [];
                  o = s;
                  p = true;
                } else {
                  o += m;
                }
                if (!p && hasSep) h.push(f);
                h = h.concat(n);
                if (hasSep) u++;
                p = false;
                if (g < s) g = s;
              }
                c.push(h);
                if (g + r > this.dynamicMinWidth) this.dynamicMinWidth = g - m + r;
                return c;
              };
            }

            // Textbox 与 Text/IText 共用同一套混排换行逻辑，缺一不可。
            fabric.Textbox.prototype._wrapLine = makeWrapLine(baseWrapLineBox);
            fabric.Text.prototype._wrapLine = makeWrapLine(baseWrapLineText);

            const boxToObject = fabric.Textbox.prototype.toObject;
            fabric.Textbox.prototype.toObject = function (props) {
              return boxToObject.call(this, (props || []).concat(EXTRA_TOOBJECT_PROPS));
            };
            const textToObject = fabric.Text.prototype.toObject;
            fabric.Text.prototype.toObject = function (props) {
              return textToObject.call(this, (props || []).concat(EXTRA_TOOBJECT_PROPS));
            };
          })();

          // 段落文本框：固定尺寸时可做九宫格定位，并统一处理溢出、裁剪和自动适配。
          (function () {
            const MIN_FIT_FONT_SIZE = 4;
            const baseInitDimensions = fabric.Textbox.prototype.initDimensions;
            const baseGetSVGLeftTopOffsets = fabric.Textbox.prototype._getSVGLeftTopOffsets;
            const baseRenderCursorOrSelection = fabric.Textbox.prototype.renderCursorOrSelection;

            const normalizeParagraph = (obj) => {
              if (!obj.isParagraph) return;
              if (!obj.paragraphSizeMode) {
                const legacy = obj.fitMode || "fixed";
                obj.paragraphSizeMode = legacy === "auto" ? "auto" : "fixed";
                obj.paragraphOverflow =
                  legacy === "clip" ? "clip" : legacy === "shrink" ? "shrink" : "overflow";
              }
              if (obj.paragraphSizeMode !== "auto") obj.paragraphSizeMode = "fixed";
              if (!["overflow", "clip", "shrink"].includes(obj.paragraphOverflow)) {
                obj.paragraphOverflow = "overflow";
              }
              if (!obj.baseFontSize || obj.baseFontSize < MIN_FIT_FONT_SIZE) {
                obj.baseFontSize = obj.fontSize;
              }
            };

            const syncFixedSize = (obj) => {
              if (obj.paragraphSizeMode !== "fixed") return;
              if (!Number.isFinite(obj.fixedWidth) || obj.fixedWidth <= 0) {
                obj.fixedWidth = obj.width;
              }
              if (!Number.isFinite(obj.fixedHeight) || obj.fixedHeight <= 0) {
                obj.fixedHeight = obj.height;
              }
            };

            const measureFittedFontSize = (obj, boxW, boxH) => {
              const nominalSize = Math.max(MIN_FIT_FONT_SIZE, obj.baseFontSize || obj.fontSize);
              let low = MIN_FIT_FONT_SIZE;
              let high = nominalSize;
              let best = MIN_FIT_FONT_SIZE;

              const measure = (size) => {
                obj._set("fontSize", size);
                obj._set("width", boxW);
                baseInitDimensions.call(obj);
                const lineFits = obj.calcTextWidth() <= boxW + 0.25;
                const heightFits = obj.calcTextHeight() <= boxH + 0.25;
                return lineFits && heightFits;
              };

              for (let i = 0; i < 12; i++) {
                const candidate = (low + high) / 2;
                if (measure(candidate)) {
                  best = candidate;
                  low = candidate;
                } else {
                  high = candidate;
                }
              }

              obj._set("fontSize", best);
              obj._set("width", boxW);
              baseInitDimensions.call(obj);
              return best;
            };

            const syncClipPath = (obj) => {
              const shouldClip =
                obj.isParagraph &&
                obj.paragraphSizeMode === "fixed" &&
                obj.paragraphOverflow === "clip";
              if (!shouldClip) {
                if (obj.clipPath) obj.clipPath = null;
                return;
              }
              const width = obj.fixedWidth || obj.width;
              const height = obj.fixedHeight || obj.height;
              const current = obj.clipPath;
              const matches =
                current &&
                Math.abs(current.width - width) < 0.01 &&
                Math.abs(current.height - height) < 0.01;
              if (!matches) {
                obj.clipPath = new fabric.Rect({
                  left: -width / 2,
                  top: -height / 2,
                  width,
                  height,
                  fill: "#000000",
                  strokeWidth: 0,
                  absolutePositioned: false,
                });
              }
              obj.set("dirty", true);
            };

            const applyParagraphDimensions = (obj) => {
              normalizeParagraph(obj);
              syncFixedSize(obj);
              const isFixed = obj.paragraphSizeMode === "fixed";
              const fixedW = isFixed ? obj.fixedWidth : null;
              const fixedH = isFixed ? obj.fixedHeight : null;

              if (isFixed) obj._set("width", fixedW);
              if (isFixed && obj.paragraphOverflow !== "shrink") {
                obj._set("fontSize", obj.baseFontSize || obj.fontSize);
              }

              if (isFixed && obj.paragraphOverflow === "shrink") {
                measureFittedFontSize(obj, fixedW, fixedH);
                obj._set("width", fixedW);
                obj._set("height", fixedH);
              } else {
                if (!isFixed) obj._set("fontSize", obj.baseFontSize || obj.fontSize);
                baseInitDimensions.call(obj);
                if (isFixed) {
                  obj._set("width", fixedW);
                  obj._set("height", fixedH);
                }
              }

              syncClipPath(obj);
              obj.set("dirty", true);
            };

            fabric.Textbox.prototype.initDimensions = function () {
              if (!this.isParagraph) return baseInitDimensions.call(this);
              applyParagraphDimensions(this);
            };

            const baseGetTopOffset = fabric.Textbox.prototype._getTopOffset;
            fabric.Textbox.prototype._getTopOffset = function () {
              if (!this.isParagraph) return baseGetTopOffset.call(this);
              const valign = this.textVAlign || "top";
              const textHeight = this.calcTextHeight();
              const delta = this.height - textHeight;
              if (valign === "middle") return -this.height / 2 + delta / 2;
              if (valign === "bottom") return -this.height / 2 + delta;
              return -this.height / 2;
            };

            fabric.Textbox.prototype._getSVGLeftTopOffsets = function () {
              const offsets = baseGetSVGLeftTopOffsets.call(this);
              if (!this.isParagraph) return offsets;
              return { ...offsets, textTop: this._getTopOffset() };
            };

            fabric.Textbox.prototype.renderCursorOrSelection = function () {
              const shouldClip =
                this.isEditing &&
                this.isParagraph &&
                this.paragraphSizeMode === "fixed" &&
                this.paragraphOverflow === "clip";
              if (!shouldClip || !this.canvas?.contextTop) {
                return baseRenderCursorOrSelection.call(this);
              }
              const boundaries = this._getCursorBoundaries();
              const ctx = this.canvas.contextTop;
              this.clearContextTop(true);
              ctx.save();
              ctx.beginPath();
              ctx.rect(-this.width / 2, -this.height / 2, this.width, this.height);
              ctx.clip();
              if (this.selectionStart === this.selectionEnd) {
                this.renderCursor(boundaries, ctx);
              } else {
                this.renderSelection(boundaries, ctx);
              }
              ctx.restore();
              ctx.restore();
            };

            fabric.Textbox.prototype.__normalizeParagraph = function () {
              normalizeParagraph(this);
            };
            fabric.Textbox.prototype.__syncParagraphClipPath = function () {
              syncClipPath(this);
            };
          })();
          this.canvas.on("mouse:move", (opt) => {
            const target = this.canvas.getActiveObject();
            if (target && target.__corner !== target._lastHoveredCorner) {
              target._lastHoveredCorner = target.__corner;
              this.canvas.requestRenderAll();
            }
          });
          // Older projects serialize Fabric's previous `strokeUniform: false` default.
          // Upgrade objects as they enter the canvas so reopening an existing project has
          // the same fixed-width outline and fixed dash spacing behavior as new objects.
          this.canvas.on("object:added", ({ target }) => {
            if (target && !target.isGrid && !target.strokeUniform) {
              target.set("strokeUniform", true);
            }
            if (target && target.isParagraph) {
              target.objectCaching = false;
              target.__normalizeParagraph?.();
              target.initDimensions();
            }
          });
          this.canvas.on("object:removed", (e) => {
            const target = e.target;
            if (target?.__activeBlobUrl) {
              URL.revokeObjectURL(target.__activeBlobUrl);
              target.__activeBlobUrl = null;
            }
            if (App.history.locked) return;
            if (target && target.sharedId && target.syncMode === "share") {
              const sharedId = target.sharedId;
              const lastValue = App.content.compute(target);
              App.canvas.getObjects().forEach((obj) => {
                if (obj.syncMode === "ref" && obj.refId === sharedId) {
                  obj.set({
                    syncMode: "none",
                    refId: null,
                    editable: true,
                    rawContent: lastValue,
                  });
                  App.content.render(obj);
                }
              });
            }
            App.dataSource?.scheduleBindingRefresh();
          });
          if (document.fonts && typeof document.fonts.addEventListener === "function") {
            // 字体（内置或本地）稍后加载完成时，刷新画布避免字形/度量回退
            document.fonts.addEventListener("loadingdone", () => {
              if (App.canvas) {
                App.canvas.getObjects().forEach((obj) => {
                  if (obj.isParagraph) obj.initDimensions();
                });
                App.canvas.requestRenderAll();
              }
            });
          }
          this.paper.init();
          this.ruler.init();
          this.history.init();
          this.zoom.autoFit();
          this.dataSource.initAutoRefresh();
          this.tableEditor.init();
          this.templates.init();
          this.events.initHotkeys();
          this.events.initEvents();
          this.ui.initDropdownMenus();
          this.ui.updateOperationState();
          if ("queryLocalFonts" in window) setTimeout(() => this.loadLocalFonts(), 1000);
        },

        fontManager: {
          fonts: new Map(),
          availableFonts: [],

          ensureBundledFont: async function (family, opts = {}) {
            if (family !== "SourceHanSansCN" && family !== "SourceHanSerifCN-Bold") return;
            if (!document.fonts || typeof document.fonts.load !== "function") {
              if (opts.strict) throw new Error("浏览器不支持字体加载");
              return;
            }
            try {
              // 内置字体改为按需加载：仅在设计中实际用到时才下载，
              // 加载完成后由 App.init 里的 loadingdone 监听器触发画布重绘。
              const weight = family === "SourceHanSansCN" ? "400" : "normal";
              const loaded = await document.fonts.load(`${weight} 16px "${family}"`);
              if (opts.strict && (!loaded || loaded.length === 0)) throw new Error("字体文件未能加载");
            } catch (e) {
              console.warn("内置字体加载失败:", family, e);
              if (opts.strict) throw e;
            }
          },

          queryLocalFonts: async function () {
            if (!("queryLocalFonts" in window)) return[];
            this.availableFonts = await window.queryLocalFonts();
            return this.availableFonts;
          },

          getFontBlob: async function (family) {
            if (this.fonts.has(family)) return this.fonts.get(family);
            if (family === "SourceHanSansCN") {
              try {
                const res = await fetch("./static/NotoSansSC-VF.ttf");
                const blob = await res.blob();
                this.fonts.set(family, blob);
                return blob;
              } catch (e) {
                console.warn("无法加载默认字体", e);
              }
            }
            if (family === "SourceHanSerifCN-Bold") {
              try {
                const res = await fetch("./static/SourceHanSerifCN-Bold.ttf");
                const blob = await res.blob();
                this.fonts.set(family, blob);
                return blob;
              } catch (e) {
                console.warn("无法加载默认字体", e);
              }
            }

            if (this.availableFonts.length === 0) await this.queryLocalFonts();
            // 3. 核心修复：优先进行【精确匹配】(匹配具体的字重/字形)
            let fontMetadata = this.availableFonts.find((f) =>
              f.postscriptName === family || f.fullName === family
            );
            if (!fontMetadata) {
              const map = {
                SimSun:["simsun", "宋体"],
                SimHei: ["simhei", "黑体"],
                KaiTi:["kaiti", "楷体", "kaiti_gb2312"],
                FangSong:["fangsong", "仿宋"],
                "Microsoft YaHei": ["yahei", "微软雅黑"],
                Arial: ["arial"],
                "Times New Roman": ["times new roman", "times"]
              };
              const aliases = map[family] || [family.toLowerCase()];
              fontMetadata = this.availableFonts.find((f) =>
                aliases.some((alias) => f.family.toLowerCase().includes(alias) || f.fullName.toLowerCase().includes(alias))
              );
            }

            if (!fontMetadata) {
              fontMetadata = this.availableFonts.find((f) => f.fullName.includes("YaHei") || f.fullName.includes("SimSun"));
              if (!fontMetadata) return null;
            }

            const rawBlob = await fontMetadata.blob();
            const arrayBuffer = await rawBlob.arrayBuffer();
            let finalBlob = rawBlob;
            const view = new DataView(arrayBuffer);
            const magic = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
            if (magic === "ttcf") {
              try {
                const ttfBuffer = this._extractTTCtoTTF(arrayBuffer);
                finalBlob = new Blob([ttfBuffer], { type: "font/ttf" });
              } catch (err) {
                console.error("TTC 解析失败", err);
              }
            }

            this.fonts.set(family, finalBlob); 
            return finalBlob;
          },

          applyToJsPDF: async function (doc, requiredFamilies) {
            for (let family of requiredFamilies) {
              const cleanFamily = family.replace(/['"]/g, "");
              try {
                const blob = await this.getFontBlob(cleanFamily);
                if (!blob) throw new Error("字体文件不可用");
                const base64 = await this._blobToBase64(blob);
                const filename = `${cleanFamily}.ttf`;
                doc.addFileToVFS(filename, base64);
                doc.addFont(filename, cleanFamily, "normal");
                doc.addFont(filename, cleanFamily, "bold");
                doc.addFont(filename, cleanFamily, "italic");
                doc.addFont(filename, cleanFamily, "bolditalic");
              } catch (error) {
                throw new Error(`字体 ${cleanFamily} 加载失败：${error?.message || "不可用"}`);
              }
            }
          },

          clearCache: function () {
            this.fonts.clear();
          },

          _extractTTCtoTTF: function (arrayBuffer) {
            const view = new DataView(arrayBuffer);
            const firstFontOffset = view.getUint32(12, false);
            const numTables = view.getUint16(firstFontOffset + 4, false);
            const newHeaderSize = 12 + numTables * 16;
            let tables =[];
            let currentNewOffset = newHeaderSize;
            for (let i = 0; i < numTables; i++) {
              const recordOffset = firstFontOffset + 12 + i * 16;
              const tag = view.getUint32(recordOffset, false);
              const checkSum = view.getUint32(recordOffset + 4, false);
              const originalOffset = view.getUint32(recordOffset + 8, false);
              const length = view.getUint32(recordOffset + 12, false);
              const padding = (4 - (length % 4)) % 4;
              tables.push({ tag, checkSum, originalOffset, length, newOffset: currentNewOffset });
              currentNewOffset += length + padding;
            }

            const ttfBuffer = new ArrayBuffer(currentNewOffset);
            const ttfView = new DataView(ttfBuffer);
            const ttfUint8 = new Uint8Array(ttfBuffer);
            const origUint8 = new Uint8Array(arrayBuffer);
            for (let i = 0; i < 12; i++) ttfUint8[i] = origUint8[firstFontOffset + i];
            for (let i = 0; i < numTables; i++) {
              const table = tables[i];
              const recordOffset = 12 + i * 16;
              ttfView.setUint32(recordOffset, table.tag, false);
              ttfView.setUint32(recordOffset + 4, table.checkSum, false);
              ttfView.setUint32(recordOffset + 8, table.newOffset, false);
              ttfView.setUint32(recordOffset + 12, table.length, false);
              for (let j = 0; j < table.length; j++) ttfUint8[table.newOffset + j] = origUint8[table.originalOffset + j];
            }
            return ttfBuffer;
          },

          _blobToBase64: function (blob) {
            return new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result.split(",")[1]);
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });
          }
        },

        history: {
          stack: [],
          stackSizes: [],
          totalBytes: 0,
          index: -1,
          stacks: Object.create(null),
          stackSizesByKey: Object.create(null),
          totalsByKey: Object.create(null),
          indicesByKey: Object.create(null),
          activeKey: "__template__",
          locked: false,
          maxSteps: 20,
          maxBytes: 32 * 1024 * 1024,
          _loadChain: Promise.resolve(),

          init: function () {
            const saveHandler = (e) => {
              const target = e?.target;
              if (!this.locked && (!target || (!target.isGrid && !target.__tableScaling))) this.saveState();
            };
            App.canvas.on({
              "object:modified": saveHandler,
              "object:added": (e) => {
                App.batch.assignAddedLabelObject(e?.target);
                saveHandler(e);
              },
              "object:removed": (e) => {
                if (App.state.paperType === "label" && App.state.label.mode === "preview") {
                  App.batch.markLabelRemoval(e?.target);
                }
                saveHandler(e);
              },
            });
          },

          // 普通设计只有一个模板级历史栈；标签预览仍使用 App.batch._labelHistory 的逐标签栈
          _key: function () {
            return "__template__";
          },

          _ensure: function (key) {
            if (!this.stacks[key]) {
              this.stacks[key] = [];
              this.stackSizesByKey[key] = [];
              this.totalsByKey[key] = 0;
              this.indicesByKey[key] = -1;
            }
            this.activeKey = key;
            this.stack = this.stacks[key];
            this.stackSizes = this.stackSizesByKey[key];
            this.totalBytes = this.totalsByKey[key] || 0;
            this.index = this.indicesByKey[key];
          },

          switchTo: function (key, initialJson) {
            if (App.batch?.state?.templateData) {
              this._ensure("__template__");
              this.updateUI();
              return;
            }
            this._ensure(key || "__template__");
            if (initialJson && this.stack.length === 0) {
              this.stack.push(initialJson);
              const size = new TextEncoder().encode(initialJson).byteLength;
              this.stackSizes.push(size);
              this.totalBytes = size;
              this.index = 0;
              this.indicesByKey[this.activeKey] = 0;
              this.totalsByKey[this.activeKey] = size;
            }
            this.updateUI();
          },

          clearKey: function (key) {
            const k = key || "__template__";
            delete this.stacks[k];
            delete this.stackSizesByKey[k];
            delete this.totalsByKey[k];
            delete this.indicesByKey[k];
            if (this.activeKey === k) {
              this.stack = [];
              this.stackSizes = [];
              this.totalBytes = 0;
              this.index = -1;
            }
            this.updateUI();
          },

          resetAll: function () {
            this.stacks = Object.create(null);
            this.stackSizesByKey = Object.create(null);
            this.totalsByKey = Object.create(null);
            this.indicesByKey = Object.create(null);
            this.stack = [];
            this.stackSizes = [];
            this.totalBytes = 0;
            this.index = -1;
            this.activeKey = "__template__";
            this.updateUI();
          },

          updateUI: function () {
            if (App.state.paperType === "label" && App.state.label.mode === "preview") {
              const id = App.batch.state.activeInstanceId;
              const history = App.batch._labelHistory[id];
              const btnUndo = document.getElementById("btnUndo");
              const btnRedo = document.getElementById("btnRedo");
              if (btnUndo && btnRedo) {
                btnUndo.disabled = !history || history.index <= 0;
                btnRedo.disabled = !history || history.index >= history.stack.length - 1;
              }
              return;
            }
            this._ensure(this._key());
            const btnUndo = document.getElementById("btnUndo");
            const btnRedo = document.getElementById("btnRedo");
            if (btnUndo && btnRedo) {
              btnUndo.disabled = this.index <= 0;
              btnRedo.disabled = this.index >= this.stack.length - 1;
            }
          },

          // 模板级撤销需要连同所有页面的显式例外一起恢复，避免只回退当前画布的局部状态
          _buildTemplateSnapshot: function () {
            const state = App.batch.state;
            const overrides = {};
            (state.instances || []).forEach((instance) => {
              if (!App.batch._hasOverrides(instance)) return;
              overrides[instance.id] = App.batch._sanitizeOverridesForStorage(instance.overrides);
            });
            return {
              kind: "template-state",
              templateId: state.templateId,
              templateRevision: state.templateRevision || 1,
              templateData: App.batch._sanitizeTemplateData(state.templateData),
              overrides,
            };
          },

          // 选中对象后，属性面板会把缺省的 prefixRaw/suffixRaw 规范化为空字符串；这类无语义变化不应多占一步撤销。
          _snapshotComparable: function (snapshot) {
            return PaperStudioPure.normalizeSnapshotForCompare(snapshot);
          },

          _pushSnapshot: function (snapshot) {
            this._ensure(this._key());
            const str = typeof snapshot === "string" ? snapshot : JSON.stringify(snapshot);
            // 从普通单页设计首次进入批量模板模式时，旧画布快照与模板快照不是同一回滚单位；
            // 丢弃旧的画布快照，避免撤销时把模板还原成尚未解析数据的原始画布。
            if (snapshot && typeof snapshot === "object" && snapshot.kind === "template-state") {
              const hasTemplateEntry = this.stack.some((entry) => {
                try {
                  return JSON.parse(entry)?.kind === "template-state";
                } catch (error) {
                  return false;
                }
              });
              if (!hasTemplateEntry && this.stack.length) {
                this.stack = [];
                this.stackSizes = [];
                this.totalBytes = 0;
                this.index = -1;
              }
            }
            if (this.index < this.stack.length - 1) {
              this.stack = this.stack.slice(0, this.index + 1);
              this.stackSizes = this.stackSizes.slice(0, this.index + 1);
              this.totalBytes = this.stackSizes.reduce((total, size) => total + size, 0);
            }
            if (this.index >= 0) {
              const previous = this.stack[this.index];
              if (previous === str || this._snapshotComparable(previous) === this._snapshotComparable(str)) return false;
            }
            const currentSize = new TextEncoder().encode(str).byteLength;
            this.stack.push(str);
            this.stackSizes.push(currentSize);
            this.totalBytes += currentSize;
            while (this.stack.length > 1 && (this.stack.length > this.maxSteps || this.totalBytes > this.maxBytes)) {
              this.totalBytes -= this.stackSizes.shift();
              this.stack.shift();
            }
            this.index = this.stack.length - 1;
            this.stacks[this.activeKey] = this.stack;
            this.stackSizesByKey[this.activeKey] = this.stackSizes;
            this.totalsByKey[this.activeKey] = this.totalBytes;
            this.indicesByKey[this.activeKey] = this.index;
            this.updateUI();
            App.state.hasUnsavedChanges = true;
            App.draft.schedule();
            return true;
          },

          // 普通单页设计首次建立模板时，把当前模板登记为第一份可撤销的模板状态；
          // 早先的纯画布快照不能回滚模板与实例，随模式切换一并丢弃。
          seedTemplateBaseline: function () {
            if (!App.batch?.state?.templateData) return;
            this._ensure("__template__");
            const hasTemplateEntry = this.stack.some((entry) => {
              try {
                return JSON.parse(entry)?.kind === "template-state";
              } catch (error) {
                return false;
              }
            });
            if (hasTemplateEntry) return;
            const str = JSON.stringify(this._buildTemplateSnapshot());
            const size = new TextEncoder().encode(str).byteLength;
            this.stack = [str];
            this.stackSizes = [size];
            this.totalBytes = size;
            this.index = 0;
            this.stacks[this.activeKey] = this.stack;
            this.stackSizesByKey[this.activeKey] = this.stackSizes;
            this.totalsByKey[this.activeKey] = this.totalBytes;
            this.indicesByKey[this.activeKey] = this.index;
            this.updateUI();
          },

          // 清除例外、迁移旧覆盖等不经过画布差异采集，但同样需要进入可撤销的模板级历史
          saveTemplateState: function () {
            if (this.locked) return;
            if (!App.batch.state.templateData) return;
            this._pushSnapshot(this._buildTemplateSnapshot());
          },

          saveState: function () {
            if (this.locked) return;
            if (App.state.paperType === "label" && App.state.label.mode === "preview") {
              const active = App.canvas.getActiveObject();
              const instanceId = active?.batchInstanceId || App.batch.state.activeInstanceId;
              if (!instanceId) return;
              App.batch.state.activeInstanceId = instanceId;
              App.batch.captureLabelInstance(instanceId);
              App.batch.recordLabelHistory(instanceId);
              App.state.hasUnsavedChanges = true;
              App.draft.schedule();
              return;
            }

            if (App.batch.state.templateData && !(App.state.paperType === "label" && App.state.label.mode === "design")) {
              if (!App.batch.state.activeInstanceId) App.batch.ensureActivePageBaseline();
              const result = App.batch.commitActiveEdit() || {};
              this._pushSnapshot(this._buildTemplateSnapshot());
              if (result.needsReload) App.batch.reloadActiveFromTemplate();
              if (result.message) Utils.toast(result.message, result.toastType || "success");
              setTimeout(() => {
                if (App.dataSource) App.dataSource.updateNavUI();
              }, 0);
              return;
            }

            // 尚未建立模板的普通单页设计继续使用画布快照历史
            App.batch.captureActive();
            const json = App.canvas.toJSON(CUSTOM_PROPS);
            json.objects = json.objects.filter((o) => !o.isGrid);
            this._pushSnapshot(JSON.stringify(json));
            setTimeout(() => {
              if (App.dataSource) {
                App.dataSource.updateNavUI();
              }
            }, 0);
          },

          reset: function () {
            this.stacks = Object.create(null);
            this.stackSizesByKey = Object.create(null);
            this.totalsByKey = Object.create(null);
            this.indicesByKey = Object.create(null);
            this.activeKey = "__template__";
            this._ensure(this.activeKey);
            this.locked = false;
            this.saveState();
          },

          // 连续撤销/重做按调用顺序串行载入，避免较早的异步快照最后完成覆盖最新状态。
          _enqueueLoad: function (jsonStr) {
            const task = this._loadChain.catch(() => {}).then(() => this.load(jsonStr));
            this._loadChain = task.catch(() => {});
            return task;
          },

          undo: function () {
            if (App.ui && typeof App.ui.isInteractionBusy === "function" && App.ui.isInteractionBusy()) {
              App.ui.notifyInteractionBusy();
              return Promise.resolve(false);
            }
            if (App.state.paperType === "label" && App.state.label.mode === "preview") {
              return App.batch.undoLabel();
            }
            if (this.index <= 0) return false;
            this.index--;
            this.indicesByKey[this.activeKey] = this.index;
            return this._enqueueLoad(this.stack[this.index]);
          },

          redo: function () {
            if (App.ui && typeof App.ui.isInteractionBusy === "function" && App.ui.isInteractionBusy()) {
              App.ui.notifyInteractionBusy();
              return Promise.resolve(false);
            }
            if (App.state.paperType === "label" && App.state.label.mode === "preview") {
              return App.batch.redoLabel();
            }
            if (this.index >= this.stack.length - 1) return false;
            this.index++;
            this.indicesByKey[this.activeKey] = this.index;
            return this._enqueueLoad(this.stack[this.index]);
          },

          load: async function (jsonStr) {
            let entry = null;
            try {
              entry = JSON.parse(jsonStr);
            } catch (error) {}
            if (entry && entry.kind === "template-state") {
              this.locked = true;
              try {
                await App.batch.restoreDesignSnapshot(entry);
              } finally {
                this.locked = false;
                this.updateUI();
                App.draft.schedule();
              }
              return;
            }

            // 兼容尚未建立模板时的画布快照
            this.locked = true;
            this._ensure(this._key());
            App.canvas.loadFromJSON(jsonStr, () => {
              App.paper.drawGrid();
              App.canvas.renderAll();
              App.ui.updateLayerList();
              App.ui.updateInspector();
              this.locked = false;
              this.indicesByKey[this.activeKey] = this.index;
              if (App.state.paperType === "label" && App.state.label.mode === "preview") {
                App.batch.captureLabelInstance(App.batch.state.activeInstanceId);
              } else {
                App.batch.captureActive();
              }
              this.updateUI();
              App.draft.schedule();
            });
          },
        },

        project: {
          // 统一构建 .paper / 模板 / 草稿共用的工程快照
          buildSnapshot: function (opts = {}) {
	            if (!opts.skipCapture) App.batch.captureActive();
            const settings = App.paper.getSettings();
            const fitLabelEl = document.getElementById("fitLabelSize");
            if (fitLabelEl) {
              settings.fitLabelSize = fitLabelEl.checked;
              if (settings.fitLabelSize && settings.type === "label") {
                const val = (id) => parseFloat(document.getElementById(id)?.value) || 0;
                const intVal = (id) => parseInt(document.getElementById(id)?.value) || 1;
                settings.marginTop = val("marginTop") * CONFIG.MM_TO_PX;
                settings.marginBottom = val("marginBottom") * CONFIG.MM_TO_PX;
                settings.marginLeft = val("marginLeft") * CONFIG.MM_TO_PX;
                settings.marginRight = val("marginRight") * CONFIG.MM_TO_PX;
                settings.labelGapH = val("labelGapH");
                settings.labelGapV = val("labelGapV");
                settings.labelCols = intVal("labelCols");
                settings.labelRows = intVal("labelRows");
              }
            }

            let canvasData;
	            if (opts.canvasData) {
	              canvasData = opts.canvasData;
	            } else if (App.batch.state.templateData) {
	              canvasData = App.batch._clone(App.batch.state.templateData);
	            } else if (App.state.paperType === "label" && App.state.label.mode === "preview") {
              canvasData = typeof App.state.label.designContent === "string" ? JSON.parse(App.state.label.designContent) : App.state.label.designContent;
            } else {
              canvasData = App.canvas.toJSON(CUSTOM_PROPS);
              canvasData.objects = (canvasData.objects || []).filter((o) => !o.isGrid);
            }

            if (canvasData && canvasData.objects) {
              canvasData.objects.forEach((obj) => {
                if (obj.type === "image" && obj.dataBinding && obj.src && obj.src.startsWith("blob:")) {
                  obj.src = "";
                }
              });
            }

            // 可选的当前页渲染快照：数据源缺失时仍能显示保存前的当前页（含单页覆盖与行数据），旧版本会忽略该字段。
            let previewData = null;
            if (!opts.canvasData && App.batch.state.templateData && App.batch.state.activeInstanceId && App.state.paperType !== "label") {
              previewData = App.canvas.toJSON(CUSTOM_PROPS);
              previewData.objects = (previewData.objects || []).filter((o) => !o.isGrid);
              previewData.objects.forEach((obj) => {
                if (obj.type === "image" && obj.dataBinding && obj.src && obj.src.startsWith("blob:")) obj.src = "";
              });
            }

            let dataSource = null;
            if (opts.includeDataSource) {
              const dsState = App.state.dataSource;
              const hasProjectSource =
                (dsState.isActive || dsState.isUnavailable) &&
                (dsState.sourceKind === "local" ? !!dsState.datasetId : !!dsState.fileHandleId);
              dataSource = hasProjectSource
                ? {
                    sourceKind: dsState.sourceKind === "local" ? "local" : "excel",
                    datasetId: dsState.sourceKind === "local" ? dsState.datasetId : "",
                    fileName: dsState.fileName,
                    currentSheet: dsState.currentSheet,
                    fileHandleId: dsState.sourceKind === "local" ? "" : dsState.fileHandleId,
                    imgDirId: dsState.imgDirId,
	                    identityField: dsState.identityField || "",
                  }
                : null;
            }

            // 冻结数据源（历史记录恢复）再次保存/自动存草稿时保留数据行
            let frozenData = null;
            if (App.state.dataSource && App.state.dataSource.frozen) {
              try {
                frozenData = App.printHistory._collectFrozenData();
              } catch (e) {
                frozenData = null;
              }
            }

            return {
	              version: "4.3",
              timestamp: new Date().toISOString(),
              settings,
              paperSize: document.getElementById("paperSize").value,
              thumbnail: App.canvas.toDataURL({
                format: "png",
                multiplier: opts.thumbnailMultiplier ?? 0.5,
              }),
              canvasData,
              ...(previewData ? { previewData } : {}),
              dataSource,
              ...(frozenData ? { frozenData } : {}),
	              batch: opts.includeBatch === false ? null : App.batch.state.templateData ? App.batch.serializeState() : null,
            };
          },
        },

        batch: {
          _loading: false,
	          _rendering: false,
          _forceReload: false,
          _identityFallback: false,
          _restoreInstanceId: "",
          _labelHistory: Object.create(null),
          _labelHistoryChain: Promise.resolve(),
          _exceptionMode: new Set(),
          _legacyResolver: null,
          // 仅在数据源、页数与实例数组均未变化时复用上次的实例协调结果；状态对象重建时清空。
          _reconcileCache: null,
          // 覆盖统计缓存：实例覆盖对象被替换或原地修改时递增版本，避免每次刷新 UI 都扫描全部实例。
          _overrideRevision: 0,
          _modifiedCache: null,
          _trackedOverrides: new WeakSet(),

          get state() {
            return App.state.batch;
          },

          _clone: function (value) {
            return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
          },

          _same: function (a, b) {
            return JSON.stringify(a) === JSON.stringify(b);
          },

          _newId: function () {
            return Utils.generateUniqueId();
          },

          _assignObjectIds: function (objects) {
            const used = new Set();
            const visit = (obj) => {
              if (!obj || typeof obj !== "object") return;
              if (!obj.id || used.has(obj.id)) obj.id = this._newId();
              used.add(obj.id);
              (obj.objects || []).forEach(visit);
            };
            (objects || []).forEach(visit);
          },

          _canvasJson: function () {
            const json = App.canvas.toJSON(CUSTOM_PROPS);
            json.objects = (json.objects || []).filter((obj) => !obj.isGrid);
            this._assignObjectIds(json.objects);
            // toJSON 返回独立副本；把生成的稳定 ID 同步回顶层活对象，避免新增对象每次提交都被当成新 ID。
            const liveObjects = (App.canvas.getObjects() || []).filter((obj) => !obj.isGrid);
            json.objects.forEach((serialized, index) => {
              const live = liveObjects[index];
              if (live && serialized && serialized.id && live.id !== serialized.id) live.id = serialized.id;
            });
            // Fabric 的自定义属性可能仍引用画布上的配置对象。基线必须独立，
            // 否则修改 serialConfig 会同时改掉基线，提交时无法识别规则变化。
            return this._clone(json);
          },

          _sanitizeTemplateObject: function (obj) {
            const visit = (item) => {
              if (!item || typeof item !== "object") return;
              if (item.type === "image" && item.dataBinding?.type === "variable" && typeof item.src === "string" && item.src.startsWith("blob:")) {
                item.src = "";
              }
              if (Array.isArray(item.objects)) item.objects.forEach(visit);
            };
            visit(obj);
            return obj;
          },

          // 模板只保存可复用的设计数据，不带当前行的临时渲染结果
          _sanitizeTemplateData: function (data) {
            if (!data || typeof data !== "object") return data;
            const clean = this._clone(data);
            (clean.objects || []).forEach((obj) => this._sanitizeTemplateObject(obj));
            return clean;
          },

          _sanitizeOverridesForStorage: function (overrides) {
            if (!overrides) return overrides;
            const clean = this._clone(overrides);
            (clean.added || []).forEach((obj) => this._sanitizeTemplateObject(obj));
            Object.keys(clean.props || {}).forEach((id) => {
              const patch = clean.props[id];
              if (!patch || typeof patch !== "object") return;
              Object.keys(patch).forEach((key) => {
                if (typeof patch[key] === "string" && patch[key].startsWith("blob:")) delete patch[key];
              });
              if (!Object.keys(patch).length) delete clean.props[id];
            });
            return clean;
          },

          _emptyOverrides: function () {
            return { props: {}, content: {}, binding: {}, added: [], removedIds: [], order: [] };
          },

          reset: function () {
            App.state.batch = {
              formatVersion: 2,
              templateId: "",
              templateRevision: 0,
              templateData: null,
              identity: { sheet: "", field: "" },
              activeInstanceId: "",
              activePageIndex: 0,
              instances: [],
              pendingLegacy: null,
            };
            this._forceReload = false;
            this._identityFallback = false;
            this._restoreInstanceId = "";
            this._reconcileCache = null;
            this._labelHistory = Object.create(null);
            this._exceptionMode = new Set();
            this._legacyResolver = null;
            const legacyModal = document.getElementById("legacyOverrideModal");
            if (legacyModal) {
              legacyModal.classList.add("hidden");
              legacyModal.classList.remove("flex");
            }
          },

          _pageNumberOf: function (instance) {
            const index = Number.isInteger(instance?.source?.itemIndex) ? instance.source.itemIndex : instance?.pageIndex || 0;
            return index + 1;
          },

          loadState: function (batchData) {
            if (!batchData || !batchData.templateData) return false;
            this._reconcileCache = null;
            const incoming = this._clone(batchData);
            incoming.templateData = this._sanitizeTemplateData(incoming.templateData);
            const isLegacy = !(Number(incoming.formatVersion) >= 2);
            const legacyEntries = [];
            if (Array.isArray(incoming.instances)) {
              incoming.instances.forEach((instance) => {
                instance.overrides = this._sanitizeOverridesForStorage(instance.overrides) || this._emptyOverrides();
                if (isLegacy && this._hasOverrides(instance)) {
                  legacyEntries.push({
                    instanceId: instance.id,
                    pageNumber: this._pageNumberOf(instance),
                    overrides: this._clone(instance.overrides),
                  });
                }
              });
            }
            this._assignObjectIds(incoming.templateData.objects);
            const instances = Array.isArray(incoming.instances) ? incoming.instances : [];
            // 旧格式的覆盖无法区分“普通编辑自动产生”和“用户真正想要的单页例外”，
            // 先隔离而不是继续让它们压住模板，等载入完成后由用户明确选择迁移方式。
            if (isLegacy) {
              instances.forEach((instance) => {
                instance.overrides = this._emptyOverrides();
                instance._baseline = null;
              });
            }
            App.state.batch = {
              formatVersion: 2,
              templateId: incoming.templateId || this._newId(),
              templateRevision: incoming.templateRevision || 1,
              templateData: incoming.templateData,
              identity: incoming.identity || { sheet: "", field: "" },
              activeInstanceId: "",
              activePageIndex: incoming.activePageIndex || 0,
              instances,
              pendingLegacy: isLegacy && legacyEntries.length
                ? {
                    entries: legacyEntries,
                    activeInstanceId: incoming.activeInstanceId || "",
                    activePageIndex: incoming.activePageIndex || 0,
                  }
                : null,
            };
            (instances || []).forEach((instance) => this._trackOverrides(instance));
            this._touchOverrides();
            if (App.state.batch.identity.field) {
              App.state.dataSource.identityField = App.state.batch.identity.field;
            }
            this._restoreInstanceId = incoming.activeInstanceId || "";
            this._forceReload = true;
            this._exceptionMode = new Set();
            return true;
          },

          serializeState: function () {
            const state = this.state;
            return {
              formatVersion: 2,
              templateId: state.templateId,
              templateRevision: state.templateRevision || 1,
              templateData: this._sanitizeTemplateData(state.templateData),
              identity: this._clone(state.identity || { sheet: "", field: "" }),
              activeInstanceId: state.activeInstanceId || "",
              activePageIndex: state.activePageIndex || 0,
              instances: (state.instances || []).map((instance) => {
                const clean = this._clone(instance);
                delete clean._baseline;
                clean.overrides = this._sanitizeOverridesForStorage(instance.overrides);
                return clean;
              }),
            };
          },

          ensureTemplate: function () {
            const state = this.state;
            if (state.templateData) return state.templateData;
            const templateData = this._canvasJson();
            state.templateId = this._newId();
            state.templateRevision = 1;
            state.templateData = templateData;
            state.identity = {
              sheet: App.state.dataSource.currentSheet || "",
              field: App.state.dataSource.identityField || "",
            };
            App.history?.seedTemplateBaseline?.();
            return templateData;
          },

          // 首次单页设计在序列数量等设置把文档变为多页前，先固定模板与当前页基线，
          // 这样随后发生的设置变更会被记录为第 1 页的修改，而不是被并进初始模板
          ensureActivePageBaseline: function () {
            if (this.state.activeInstanceId) return true;
            if (App.state.paperType === "label" && App.state.label.mode === "preview") return false;
            const liveObjects = (App.canvas.getObjects() || []).filter((obj) => obj && !obj.isGrid);
            liveObjects.forEach((obj) => {
              if (!obj.id) obj.id = this._newId();
            });
            if (!this.state.templateData) this.ensureTemplate();
            if (!this.state.templateData) return false;
            const pageIndex = Math.max(0, Number(App.state.currentDataIndex) || 0);
            this.reconcileInstances(Math.max(1, pageIndex + 1));
            const instance = this.instanceForPage(pageIndex);
            if (!instance) return false;
            this.state.activeInstanceId = instance.id;
            this.state.activePageIndex = pageIndex;
            instance._baseline = this._canvasJson();
            if (App.history?.seedTemplateBaseline) App.history.seedTemplateBaseline();
            if (App.history?.switchTo) App.history.switchTo(instance.id, JSON.stringify(instance._baseline));
            this.updateUI();
            return true;
          },

          invalidate: function (force = true) {
            if (force) this._forceReload = true;
            this._identityFallback = false;
          },

          migrateRecordKeys: function () {
            if (!App.state.dataSource.isActive) return;
            this.state.instances.forEach((instance) => {
              if (!instance.source) return;
              instance.recordKey = this._recordKey(instance.source.sheet, instance.source.rowIndex, instance.source.copyIndex);
            });
          },

          shouldHandlePage: function (totalPages) {
            const ds = App.state.dataSource;
            return !!(this.state.templateData || (ds.isActive && (ds.data.length > 0 || ds.workbook)) || totalPages > 1);
          },

          _sheetRows: function (sheetName) {
            const ds = App.state.dataSource;
            const sheet = sheetName || ds.currentSheet;
            // 历史记录恢复的冻结数据没有 workbook，行数据直接来自缓存
            if (App.dataSource._sheetCache && Array.isArray(App.dataSource._sheetCache[sheet])) {
              return App.dataSource._sheetCache[sheet];
            }
            if (sheet === ds.currentSheet && Array.isArray(ds.data)) return ds.data;
            if (!ds.workbook || !ds.workbook.Sheets[sheet]) return [];
            if (!App.dataSource._sheetCache) App.dataSource._sheetCache = {};
            if (!App.dataSource._sheetCache[sheet]) {
              App.dataSource._sheetCache[sheet] = XLSX.utils.sheet_to_json(ds.workbook.Sheets[sheet], {
                raw: false,
                dateNF: "yyyy-mm-dd",
                defval: "",
              });
            }
            return App.dataSource._sheetCache[sheet];
          },

          _fieldValue: function (sheet, rowIndex, field) {
            if (!field) return "";
            const row = this._sheetRows(sheet)[rowIndex];
            if (!row) return "";
            const value = row[field];
            return value === undefined || value === null ? "" : String(value);
          },

          _validIdentityField: function () {
            const ds = App.state.dataSource;
            const field = ds.identityField || this.state.identity.field || "";
            if (!field) return false;
            const values = (ds.data || []).map((row) => String(row[field] ?? "").trim());
            return values.length > 0 && values.every(Boolean) && new Set(values).size === values.length;
          },

          _recordKey: function (sheet, rowIndex, copyIndex, validIdentity) {
            const ds = App.state.dataSource;
            const field = ds.identityField || this.state.identity.field || "";
            const row = this._sheetRows(sheet)[rowIndex];
            if (field && row && String(row[field] ?? "").trim() !== "" && (validIdentity ?? this._validIdentityField())) {
              return `id:${field}:${String(row[field]).trim()}#copy:${copyIndex}`;
            }
            this._identityFallback = true;
            return `row:${rowIndex}#copy:${copyIndex}`;
          },

          _ensureInstance: function (source, pageIndex, totalPages, instancesByKey, validIdentity) {
            const recordKey = this._recordKey(source.sheet, source.rowIndex, source.copyIndex, validIdentity);
            let instance = instancesByKey ? instancesByKey.get(recordKey) : this.state.instances.find((item) => item.recordKey === recordKey);
            if (!instance) {
              instance = {
                id: this._newId(),
                recordKey,
                source: this._clone(source),
                pageIndex,
                totalPages,
                overrides: {
                  props: {},
                  content: {},
                  binding: {},
                  added: [],
                  removedIds: [],
                  order: [],
                },
              };
              this.state.instances.push(instance);
              if (instancesByKey) instancesByKey.set(recordKey, instance);
              this._trackOverrides(instance);
            }
            const previousSource = instance.source || {};
            if (
              previousSource.sheet !== source.sheet ||
              previousSource.rowIndex !== source.rowIndex ||
              previousSource.copyIndex !== source.copyIndex ||
              previousSource.copies !== source.copies ||
              previousSource.itemIndex !== source.itemIndex
            ) {
              instance.source = this._clone(source);
            }
            instance.pageIndex = pageIndex;
            instance.totalPages = totalPages;
            return instance;
          },

          _canReuseReconcileCache: function (totalPages) {
            const cache = this._reconcileCache;
            const ds = App.state.dataSource;
            if (!cache || !ds.isActive) return false;
            const paperType = App.state.paperType;
            const defaultCopies = paperType === "label" ? Math.max(1, App.paper.getSettings().labelQuantity || 1) : 1;
            return (
              cache.totalPages === totalPages &&
              cache.instances === this.state.instances &&
              cache.instancesLength === this.state.instances.length &&
              cache.currentSheet === ds.currentSheet &&
              cache.workbook === ds.workbook &&
              cache.data === ds.data &&
              cache.copyField === (ds.copyField || "") &&
              cache.identityField === (ds.identityField || "") &&
              cache.virtualEnabled === App.dataSource._virtualEnabled() &&
              cache.defaultCopies === defaultCopies &&
              cache.paperType === paperType
            );
          },

          reconcileInstances: function (totalPages) {
            const ds = App.state.dataSource;
            this.state.identity = {
              sheet: ds.currentSheet || "",
              field: ds.identityField || "",
            };
            const max = Math.max(1, totalPages || App.dataSource.calculateTotalPages());
            if (this._canReuseReconcileCache(max)) return this._reconcileCache.result;
            this._reconcileCache = null;
            const instancesByKey = new Map();
            this.state.instances.forEach((instance) => {
              if (!instancesByKey.has(instance.recordKey)) instancesByKey.set(instance.recordKey, instance);
            });
            const validIdentity = this._validIdentityField();
            if (ds.isActive) {
              for (let index = 0; index < max; index++) {
                const virt = App.dataSource._virtualEnabled()
                  ? App.dataSource._resolveVirtual(index)
                  : { rowIndex: index, copyIndex: 0, copies: 1 };
                this._ensureInstance(
                  {
                    sheet: ds.currentSheet,
                    rowIndex: virt.rowIndex,
                    copyIndex: virt.copyIndex,
                    copies: virt.copies,
                    itemIndex: index,
                  },
                  index,
                  max,
                  instancesByKey,
                  validIdentity,
                );
              }
            } else {
              const serialCount = App.dataSource.getCanvasState().maxSerialCount || 1;
              for (let index = 0; index < Math.max(max, serialCount); index++) {
                this._ensureInstance(
                  {
                    sheet: "",
                    rowIndex: index,
                    copyIndex: 0,
                    copies: 1,
                    itemIndex: index,
                  },
                  index,
                  max,
                  instancesByKey,
                  validIdentity,
                );
              }
            }
            const activeInstances = this.state.instances.filter((instance) => instance.source?.itemIndex < max);
            if (ds.isActive) {
              const paperType = App.state.paperType;
              this._reconcileCache = {
                totalPages: max,
                instances: this.state.instances,
                instancesLength: this.state.instances.length,
                currentSheet: ds.currentSheet,
                workbook: ds.workbook,
                data: ds.data,
                copyField: ds.copyField || "",
                identityField: ds.identityField || "",
                virtualEnabled: App.dataSource._virtualEnabled(),
                defaultCopies: paperType === "label" ? Math.max(1, App.paper.getSettings().labelQuantity || 1) : 1,
                paperType,
                result: activeInstances,
              };
            }
            return activeInstances;
          },

          instanceForPage: function (pageIndex) {
            return this.state.instances.find((instance) => instance.source?.itemIndex === pageIndex);
          },

          instanceForLabel: function (rowIndex, copyIndex, physicalPage, physicalTotal) {
            this._reconcileCache = null;
            this._touchOverrides();
            const ds = App.state.dataSource;
            const sheet = ds.currentSheet || "";
            const recordKey = this._recordKey(sheet, rowIndex, copyIndex);
            let instance = this.state.instances.find((item) => item.recordKey === recordKey);
            if (!instance) {
              instance = {
                id: this._newId(),
                recordKey,
                source: { sheet, rowIndex, copyIndex, copies: 1, itemIndex: -1 },
                pageIndex: physicalPage || 0,
                totalPages: physicalTotal || 1,
                overrides: {
                  props: {},
                  content: {},
                  binding: {},
                  added: [],
                  removedIds: [],
                  order: [],
                },
              };
              this.state.instances.push(instance);
            }
            this._trackOverrides(instance);
            instance.pageIndex = physicalPage || 0;
            instance.totalPages = physicalTotal || 1;
            return instance;
          },

          _deepMerge: function (target, source) {
            if (!source || typeof source !== "object") return target;
            if (Array.isArray(source)) return this._clone(source);
            const out = target && typeof target === "object" && !Array.isArray(target) ? target : {};
            Object.keys(source).forEach((key) => {
              const value = source[key];
              if (value && typeof value === "object" && !Array.isArray(value)) {
                out[key] = this._deepMerge(out[key], value);
              } else {
                out[key] = this._clone(value);
              }
            });
            return out;
          },

          _rawText: function (obj) {
            if (obj.rawContent !== undefined && obj.rawContent !== null) return String(obj.rawContent);
            let text = String(obj.text || "");
            const prefix = obj.prefixRaw !== undefined ? obj.prefixRaw : obj.prefix || "";
            const suffix = obj.suffixRaw !== undefined ? obj.suffixRaw : obj.suffix || "";
            if (prefix && text.startsWith(prefix)) text = text.substring(prefix.length);
            if (suffix && text.endsWith(suffix)) text = text.substring(0, text.length - suffix.length);
            return text;
          },

          _resolveTopLevelText: function (obj, instance, contentOverride, serialContext) {
            let raw = this._rawText(obj);
            const binding = obj.dataBinding;
            const rowIndex = instance.source?.rowIndex || 0;
            if (!obj.isSerialNumber && contentOverride && contentOverride.rawContent !== undefined) {
              raw = String(contentOverride.rawContent);
            } else if (obj.isDynamicPageNum && obj.pageConfig) {
              raw = App.dataSource._formatPageNum(obj.pageConfig, {
                page: instance.pageIndex || 0,
                total: instance.totalPages || 1,
                copy: instance.source?.copyIndex || 0,
                copies: instance.source?.copies || 1,
              });
            } else if (obj.isSerialNumber && obj.serialConfig) {
              raw = App.tools._formatSerialNumber(obj.serialConfig, rowIndex, serialContext);
            } else if (obj.isDynamicDate && obj.dateConfig) {
              raw = Utils.formatDate(new Date(), null, obj.dateConfig);
            } else if (binding && binding.type === "variable" && binding.field) {
              raw = this._fieldValue(binding.sheet || instance.source?.sheet, rowIndex, binding.field);
            }

            const prefix =
              contentOverride && contentOverride.prefixRaw !== undefined
                ? String(contentOverride.prefixRaw)
                : obj.prefixRaw !== undefined
                  ? String(obj.prefixRaw)
                  : String(obj.prefix || "");
            const suffix =
              contentOverride && contentOverride.suffixRaw !== undefined
                ? String(contentOverride.suffixRaw)
                : obj.suffixRaw !== undefined
                  ? String(obj.suffixRaw)
                  : String(obj.suffix || "");
            return { raw, prefix, suffix };
          },

          _resolveTable: function (obj, instance, contentOverride) {
            if (!obj.tableData || !Array.isArray(obj.tableData.cells)) return;
            const rowIndex = instance.source?.rowIndex || 0;
            const cellOverrides = contentOverride?.cells || {};
            obj.tableData.cells.forEach((row, rowPos) => {
              row.forEach((cell, colPos) => {
                if (!cell) return;
                const key = `${rowPos}:${colPos}`;
                if (cellOverrides[key]?.text !== undefined) {
                  cell.text = cellOverrides[key].text;
                } else if (cell.dataBinding?.type === "variable" && cell.dataBinding.field) {
                  cell.text = this._fieldValue(cell.dataBinding.sheet || instance.source?.sheet, rowIndex, cell.dataBinding.field);
                }
              });
            });
          },

          _resolveSharedReferences: function (objects) {
            const shared = new Map();
            const rawById = new Map();
            objects.forEach((obj) => {
              if (obj.syncMode === "share" && obj.sharedId) shared.set(obj.sharedId, obj);
              rawById.set(obj.id, this._rawText(obj));
            });
            const memo = new Map();
            const visiting = new Set();
            const interpolate = (text) =>
              String(text || "").replace(/\{([^}]+)\}/g, (match, key) => (shared.has(key) ? compute(key) : match));
            const compute = (id) => {
              if (memo.has(id)) return memo.get(id);
              if (visiting.has(id)) return "";
              visiting.add(id);
              const source = shared.get(id);
              const value = source
                ? interpolate(source.rawContent !== undefined ? source.rawContent : rawById.get(source.id) || "")
                : "";
              visiting.delete(id);
              memo.set(id, value);
              return value;
            };

            objects.forEach((obj) => {
              let raw = this._rawText(obj);
              if (obj.syncMode === "ref" && obj.refId) raw = compute(obj.refId);
              raw = interpolate(raw);
              const prefix = interpolate(obj.prefixRaw !== undefined ? obj.prefixRaw : obj.prefix || "");
              const suffix = interpolate(obj.suffixRaw !== undefined ? obj.suffixRaw : obj.suffix || "");
              obj.rawContent = raw;
              obj.prefixRaw = prefix;
              obj.suffixRaw = suffix;
              obj.prefix = prefix;
              obj.suffix = suffix;
              if (["i-text", "textbox", "text"].includes(obj.type)) obj.text = prefix + raw + suffix;
              if (obj.isBarcode && obj.barcodeConfig) obj.barcodeConfig.text = prefix + raw + suffix;
              if (obj.tableData?.cells) {
                obj.tableData.cells.forEach((row) =>
                  row.forEach((cell) => {
                    if (!cell) return;
                    if (cell.syncMode === "ref" && cell.refId) cell.text = compute(cell.refId);
                    else cell.text = interpolate(cell.text);
                  }),
                );
              }
            });
          },

          resolveInstance: function (instance, serialContext) {
            this.ensureTemplate();
            const template = this.state.templateData;
            const base = this._clone(template);
            const overrides = instance.overrides || {};
            // 纯函数负责独立克隆模板基础层、合并样式/绑定、增删和顺序；模板原对象保持不变。
            const objects = PaperStudioPure.mergeInstanceObjects(template.objects || [], overrides);

            objects.forEach((obj) => {
              const contentOverride = overrides.content?.[obj.id];
              if (obj.isTable) {
                this._resolveTable(obj, instance, contentOverride);
              } else {
                const resolved = this._resolveTopLevelText(obj, instance, contentOverride, serialContext);
                obj.rawContent = resolved.raw;
                obj.prefixRaw = resolved.prefix;
                obj.suffixRaw = resolved.suffix;
                obj.prefix = resolved.prefix;
                obj.suffix = resolved.suffix;
                if (["i-text", "textbox", "text"].includes(obj.type)) {
                  obj.text = resolved.prefix + resolved.raw + resolved.suffix;
                }
                if (obj.isBarcode && obj.barcodeConfig) {
                  obj.barcodeConfig.text = resolved.prefix + resolved.raw + resolved.suffix;
                }
              }
            });
            this._resolveSharedReferences(objects);
            base.objects = objects;
            return base;
          },

          _copyObjectMeta: function (from, to) {
            [
              "id",
              "dataBinding",
              "rawContent",
              "prefix",
              "suffix",
              "prefixRaw",
              "suffixRaw",
              "sharedId",
              "refId",
              "syncMode",
              "batchInstanceId",
              "templateObjectId",
              "batchLabelOrigin",
              "isSerialNumber",
              "serialConfig",
              "isDynamicDate",
              "dateConfig",
              "isDynamicPageNum",
              "pageConfig",
              "isBarcode",
              "barcodeConfig",
              "imgDirId",
              "imgDirName",
            ].forEach((key) => {
              if (from[key] !== undefined) to[key] = from[key];
            });
          },

          _replaceTable: function (target) {
            const center = target.getCenterPoint();
            const replacement = App.tableEditor.buildFabricTable(this._clone(target.tableData));
            replacement.set({
              left: center.x,
              top: center.y,
              angle: target.angle,
              scaleX: target.scaleX,
              scaleY: target.scaleY,
              opacity: target.opacity,
            });
            this._copyObjectMeta(target, replacement);
            const objects = App.canvas.getObjects();
            const index = objects.indexOf(target);
            App.canvas.remove(target);
            App.canvas.insertAt(replacement, index >= 0 ? index : objects.length, false);
            return replacement;
          },

          _hydrateCanvas: async function (instance, opts = {}) {
            const isCurrent = typeof opts.isCurrent === "function" ? opts.isCurrent : () => true;
            if (!isCurrent()) return false;
            const tasks = [];
            const objects = [...App.canvas.getObjects()];
            for (let obj of objects) {
	              const objectOverride = instance.overrides?.props?.[obj.id] || {};
	              if (objectOverride.width !== undefined) obj.__batchManualWidth = true;
	              if (objectOverride.height !== undefined) obj.__batchManualHeight = true;
              if (obj.isTable && obj.tableData) {
                obj = this._replaceTable(obj);
              }
              if (obj.isBarcode && obj.barcodeConfig && (obj.dataBinding?.type === "variable" || obj.isSerialNumber || obj.isDynamicDate || obj.isDynamicPageNum)) {
                tasks.push(
                  App.barcode
                    .createOrUpdate(obj, obj.barcodeConfig)
                    .then((replacement) => {
                      if (!isCurrent()) return;
                      this._copyObjectMeta(obj, replacement);
                      const index = App.canvas.getObjects().indexOf(obj);
                      App.canvas.remove(obj);
                      App.canvas.insertAt(replacement, index >= 0 ? index : App.canvas.getObjects().length, false);
                    })
                    .catch((error) => console.warn("Batch barcode render failed", error)),
                );
              }
              if (obj.type === "image" && obj.dataBinding?.type === "variable") {
                const filename = this._fieldValue(
                  obj.dataBinding.sheet || instance.source?.sheet,
                  instance.source?.rowIndex || 0,
                  obj.dataBinding.field,
                );
                tasks.push(App.dataSource._updateImageAsync(obj, filename));
              }
            }
            await Promise.all(tasks);
            if (!isCurrent()) return false;
            App.canvas.renderAll();
            return true;
          },

          _setBatchEditable: function () {
            if (App.state.paperType === "label" && App.state.label.mode === "preview") return;
            App.canvas.getObjects().forEach((obj) => {
              if (["i-text", "textbox", "text"].includes(obj.type)) obj.set("editable", true);
            });
          },

          loadInstance: async function (instance, opts = {}) {
            const isCurrent = typeof opts.isCurrent === "function" ? opts.isCurrent : () => true;
            if (!isCurrent()) return false;
            // 过期加载遗留的 busy 标记不能阻塞回滚或后续正常载入；每次调用以独立的守卫函数标识所有权。
            if (this._loading && !(this._loadingGuard && !this._loadingGuard())) return false;
            this._loading = true;
            this._loadingGuard = isCurrent;
            const wasLocked = App.history.locked;
            App.history.locked = true;
            try {
              const resolved = this.resolveInstance(instance);
              await new Promise((resolve) => {
                App.canvas.loadFromJSON(resolved, () => resolve());
              });
              if (!isCurrent()) return false;
              App.paper.drawGrid();
              const hydrated = await this._hydrateCanvas(instance, { isCurrent });
              if (!isCurrent() || hydrated === false) return false;
              this._setBatchEditable();
              instance._baseline = this._canvasJson();
              this.state.activeInstanceId = instance.id;
              this.state.activePageIndex = instance.pageIndex || 0;
              App.state.currentDataIndex = this.state.activePageIndex;
              App.history.switchTo(instance.id, JSON.stringify(instance._baseline));
              App.ui.updateLayerList();
              App.ui.updateInspector();
              this.updateUI();
              return true;
            } finally {
              if (this._loadingGuard === isCurrent) {
                this._loading = false;
                this._loadingGuard = null;
                if (isCurrent()) {
                  App.history.locked = wasLocked;
                  App.canvas.requestRenderAll();
                }
              }
            }
          },

          deactivate: async function (opts = {}) {
            const isCurrent = typeof opts.isCurrent === "function" ? opts.isCurrent : () => true;
            if (!isCurrent() || !this.state.templateData) return false;
            this.captureActive();
            const template = this._clone(this.state.templateData);
            const wasLocked = App.history.locked;
            App.history.locked = true;
            try {
              await new Promise((resolve) => App.canvas.loadFromJSON(template, () => resolve()));
              if (!isCurrent()) return false;
              App.paper.drawGrid();
              App.canvas.renderAll();
            } finally {
              if (isCurrent()) App.history.locked = wasLocked;
            }
            if (!isCurrent()) return false;
            this.state.activeInstanceId = "";
            return true;
          },

          activatePage: async function (pageIndex, opts = {}) {
            const isCurrent = typeof opts.isCurrent === "function" ? opts.isCurrent : () => true;
            if (!isCurrent()) return false;
            const totalPages = Math.max(1, opts.totalPages || App.dataSource.calculateTotalPages());
            if (App.state.paperType === "label") return false;
            if (!this.shouldHandlePage(totalPages)) return false;
            this.ensureTemplate();
            this.reconcileInstances(totalPages);
            const safeIndex = Math.max(0, Math.min(pageIndex || 0, totalPages - 1));
            const instance = this.instanceForPage(safeIndex);
            if (!instance) return false;
            this.captureActive();
            const restoreMatches = this._restoreInstanceId === instance.id;
            const force = this._forceReload || opts.force || restoreMatches;
            if (restoreMatches) this._restoreInstanceId = "";
            this._forceReload = false;
            this.state.activePageIndex = safeIndex;
            App.state.currentDataIndex = safeIndex;
            if (force || this.state.activeInstanceId !== instance.id) {
              const loaded = await this.loadInstance(instance, { isCurrent });
              if (!isCurrent() || loaded === false) return false;
            } else {
              this.updateUI();
            }
            if (!isCurrent()) return false;
            App.dataSource.updateNavUI();
            return true;
          },

          _expectedRaw: function (obj, instance) {
            if (obj.dataBinding?.type === "variable" && obj.dataBinding.field) {
              return this._fieldValue(obj.dataBinding.sheet || instance.source?.sheet, instance.source?.rowIndex || 0, obj.dataBinding.field);
            }
            if (obj.isDynamicPageNum && obj.pageConfig) {
              return App.dataSource._formatPageNum(obj.pageConfig, {
                page: instance.pageIndex || 0,
                total: instance.totalPages || 1,
                copy: instance.source?.copyIndex || 0,
                copies: instance.source?.copies || 1,
              });
            }
            if (obj.isSerialNumber && obj.serialConfig) {
              return App.tools._formatSerialNumber(obj.serialConfig, instance.source?.rowIndex || 0, App.tools._getLabelSerialRenderContext());
            }
            if (obj.isDynamicDate && obj.dateConfig) return Utils.formatDate(new Date(), null, obj.dateConfig);
            return null;
          },

          _runtimePropKeys: function (currentObj, baselineObj) {
            const always = new Set();
            const compared = new Set();
            const dynamicBinding = currentObj?.dataBinding?.type === "variable" || baselineObj?.dataBinding?.type === "variable";
            if ((currentObj?.type === "image" || baselineObj?.type === "image") && dynamicBinding) {
              ["src", "crossOrigin"].forEach((key) => always.add(key));
              ["width", "height", "scaleX", "scaleY"].forEach((key) => compared.add(key));
            }
            const barcode = currentObj?.isBarcode || baselineObj?.isBarcode;
            const dynamicBarcode =
              barcode &&
              (dynamicBinding ||
                currentObj?.isSerialNumber ||
                baselineObj?.isSerialNumber ||
                currentObj?.isDynamicDate ||
                baselineObj?.isDynamicDate ||
                currentObj?.isDynamicPageNum ||
                baselineObj?.isDynamicPageNum);
            if (dynamicBarcode) {
              ["objects", "width", "height"].forEach((key) => always.add(key));
              ["scaleX", "scaleY", "barcodeConfig"].forEach((key) => compared.add(key));
            }
            if (currentObj?.isTable || baselineObj?.isTable) compared.add("tableData");
            return { always, compared };
          },

          _captureDiff: function (current, baseline, instance, previous) {
            const overrides = {
              props: {},
              content: {},
              binding: {},
              added: [],
              removedIds: [],
              order: [],
            };

            const currentById = new Map((current.objects || []).map((obj) => [obj.id, obj]));
            const baselineById = new Map((baseline.objects || []).map((obj) => [obj.id, obj]));
            // 上一次渲染/采集留下的画布快照：用于区分"用户手动修改"与"数据源刷新后的残留旧值"
            const previousById = new Map((previous?.objects || []).map((obj) => [obj.id, obj]));
            baselineById.forEach((obj, id) => {
              if (!currentById.has(id)) {
                const addedIndex = overrides.added.findIndex((item) => item.id === id);
                if (addedIndex >= 0) overrides.added.splice(addedIndex, 1);
                else if (!overrides.removedIds.includes(id)) overrides.removedIds.push(id);
              }
            });
            currentById.forEach((obj, id) => {
              if (!baselineById.has(id)) {
                overrides.removedIds = overrides.removedIds.filter((item) => item !== id);
                if (!overrides.added.some((item) => item.id === id)) overrides.added.push(this._sanitizeTemplateObject(this._clone(obj)));
              }
            });

            const skip = new Set([
              "id",
              "selectable",
              "evented",
              "editable",
              "text",
              "rawContent",
              "prefix",
              "suffix",
              "prefixRaw",
              "suffixRaw",
              "dataBinding",
              "batchInstanceId",
              "templateObjectId",
              "batchLabelOrigin",
            ]);
            currentById.forEach((currentObj, id) => {
              const baselineObj = baselineById.get(id);
              if (!baselineObj) return;
              const propPatch = {};
              const runtimeKeys = this._runtimePropKeys(currentObj, baselineObj);
              const previousObj = previousById.get(id);
              const keys = new Set([...Object.keys(currentObj), ...Object.keys(baselineObj)]);
              keys.forEach((key) => {
                if (skip.has(key)) return;
	                const isTextObject = ["i-text", "textbox", "text"].includes(currentObj.type);
	                if (isTextObject && key === "width" && !currentObj.__batchManualWidth) return;
	                if (isTextObject && key === "height" && !currentObj.__batchManualHeight) return;
                // 动态图片/条码的自然尺寸、缩放、生成路径会随当前行变化：
                // 与上一次实际渲染基线相同说明只是运行期差异，不应当作本页修改
                if (runtimeKeys.always.has(key)) return;
                if (runtimeKeys.compared.has(key) && previousObj) {
                  let runtimeUnchanged = this._same(currentObj[key], previousObj[key]);
                  // 绑定图片换行重载时会保持视觉尺寸；只有用户手动缩放改变了视觉尺寸才提升尺寸与缩放属性
                  if (
                    ["width", "height", "scaleX", "scaleY"].includes(key) &&
                    currentObj.type === "image" &&
                    baselineObj.type === "image"
                  ) {
                    const visual = (obj) => ({
                      w: (Number(obj.width) || 0) * (Number(obj.scaleX) || 0),
                      h: (Number(obj.height) || 0) * (Number(obj.scaleY) || 0),
                    });
                    const now = visual(currentObj);
                    const before = visual(previousObj);
                    const resized =
                      Math.abs(now.w - before.w) > Math.max(0.05, Math.abs(before.w) * 0.001) ||
                      Math.abs(now.h - before.h) > Math.max(0.05, Math.abs(before.h) * 0.001);
                    runtimeUnchanged = !resized;
                  }
                  // 条码内容文本由当前行数据生成，只有其他配置键变化才算用户修改
                  if (!runtimeUnchanged && key === "barcodeConfig" && currentObj[key] && previousObj[key]) {
                    const currentConfig = this._clone(currentObj[key]);
                    const previousConfig = this._clone(previousObj[key]);
                    delete currentConfig.text;
                    delete previousConfig.text;
                    runtimeUnchanged = this._same(currentConfig, previousConfig);
                  }
                  if (runtimeUnchanged) return;
                }
                if (!this._same(currentObj[key], baselineObj[key])) propPatch[key] = this._clone(currentObj[key]);
              });
              if (Object.keys(propPatch).length) {
                overrides.props[id] = this._deepMerge(overrides.props[id] || {}, propPatch);
              }

              if (!this._same(currentObj.dataBinding, baselineObj.dataBinding)) {
                overrides.binding[id] = this._clone(currentObj.dataBinding || null);
              }

              const content = overrides.content[id] || {};
              ["prefixRaw", "suffixRaw"].forEach((key) => {
                if (!this._same(currentObj[key], baselineObj[key])) content[key] = currentObj[key];
              });
              const currentRaw = currentObj.rawContent !== undefined ? currentObj.rawContent : this._rawText(currentObj);
              const baselineRaw = baselineObj.rawContent !== undefined ? baselineObj.rawContent : this._rawText(baselineObj);
              if (!this._same(currentRaw, baselineRaw)) {
                const expected = this._expectedRaw(currentObj, instance);
                const previousObj = previousById.get(id);
                const previousRaw = previousObj
                  ? previousObj.rawContent !== undefined
                    ? previousObj.rawContent
                    : this._rawText(previousObj)
                  : undefined;
                const previousOverride = instance.overrides?.content?.[id];
                // 画布上的文本仍是刷新前的值时，差异来自数据源 / 模板变化，不能当作用户个性化内容固化下来
                const stale = previousRaw !== undefined && String(previousRaw) === String(currentRaw);
                const preserved =
                  previousOverride &&
                  previousOverride.rawContent !== undefined &&
                  String(previousOverride.rawContent) === String(currentRaw);
                if ((expected !== null && String(currentRaw) === String(expected)) || (stale && !preserved)) {
                  delete content.rawContent;
                } else {
                  content.rawContent = currentRaw;
                }
              }

              if (currentObj.tableData?.cells && baselineObj.tableData?.cells) {
                const cells = content.cells || {};
                const previousCells = previousById.get(id)?.tableData?.cells;
                const previousCellOverrides = instance.overrides?.content?.[id]?.cells || {};
                currentObj.tableData.cells.forEach((row, rowIndex) => {
                  row.forEach((cell, colIndex) => {
                    const key = `${rowIndex}:${colIndex}`;
                    const baseCell = baselineObj.tableData.cells?.[rowIndex]?.[colIndex];
                    if (!cell || !baseCell || cell.text === baseCell.text) return;
                    const expected = cell.dataBinding?.type === "variable"
                      ? this._fieldValue(cell.dataBinding.sheet || instance.source?.sheet, instance.source?.rowIndex || 0, cell.dataBinding.field)
                      : null;
                    if (expected !== null && String(cell.text) === String(expected)) return;
                    const staleCell = String(previousCells?.[rowIndex]?.[colIndex]?.text) === String(cell.text);
                    const preservedCell = previousCellOverrides[key]?.text !== undefined && String(previousCellOverrides[key].text) === String(cell.text);
                    if (staleCell && !preservedCell) return;
                    cells[key] = { text: cell.text };
                  });
                });
                if (Object.keys(cells).length) content.cells = cells;
              }
              if (Object.keys(content).length) overrides.content[id] = content;
            });

            const baselineOrder = (baseline.objects || []).map((obj) => obj.id);
            const currentOrder = (current.objects || []).map((obj) => obj.id);
            if (!this._same(currentOrder, baselineOrder)) overrides.order = currentOrder;
            return overrides;
          },

          // 覆盖检查位于每次切页的 UI 刷新路径上；只判断是否有关键，避免为每个实例反复分配 Object.keys 数组。
          _touchOverrides: function () {
            this._overrideRevision++;
            this._modifiedCache = null;
          },

          // 实例覆盖通过访问器赋值时自动失效缓存；内部原地修改的位置会显式调用 _touchOverrides。
          _trackOverrides: function (instance) {
            if (!instance || this._trackedOverrides.has(instance)) return;
            let current = instance.overrides;
            Object.defineProperty(instance, "overrides", {
              enumerable: true,
              configurable: true,
              get() {
                return current;
              },
              set(value) {
                current = value;
                App.batch._touchOverrides();
              },
            });
            this._trackedOverrides.add(instance);
          },

          _hasAnyKeys: function (value) {
            return PaperStudioPure.hasAnyOwnKeys(value);
          },

          _hasOverrides: function (instance) {
            const overrides = instance?.overrides || {};
            return !!(
              this._hasAnyKeys(overrides.props) ||
              this._hasAnyKeys(overrides.content) ||
              this._hasAnyKeys(overrides.binding) ||
              (overrides.added || []).length ||
              (overrides.removedIds || []).length ||
              (overrides.order || []).length
            );
          },

          _modifiedSummary: function (instance) {
            const overrides = instance?.overrides || {};
            const tags = [];
            if (this._hasAnyKeys(overrides.props)) tags.push("样式/位置");
            if (this._hasAnyKeys(overrides.content)) tags.push("文本内容");
            if (this._hasAnyKeys(overrides.binding)) tags.push("字段绑定");
            const addedCount = (overrides.added || []).length;
            const removedCount = (overrides.removedIds || []).length;
            if (addedCount) tags.push(`新增 ${addedCount} 个对象`);
            if (removedCount) tags.push(`删除 ${removedCount} 个对象`);
            if ((overrides.order || []).length && !addedCount && !removedCount) tags.push("图层顺序");
            return { modified: tags.length > 0, tags };
          },

          // 当前输出范围内，按物理页汇总仍然保有个性化覆盖的页面
          getModifiedInstances: function (totalPages) {
            if (App.state.paperType === "label" && App.state.label.mode === "preview") return [];
            const max = Math.max(1, totalPages || App.dataSource.calculateTotalPages());
            const instances = this.state.instances || [];
            const cached = this._modifiedCache;
            if (
              cached &&
              cached.revision === this._overrideRevision &&
              cached.instances === instances &&
              cached.instancesLength === instances.length &&
              cached.max === max
            ) {
              return cached.result.slice();
            }
            const result = [];
            instances.forEach((instance) => {
              const summary = this._modifiedSummary(instance);
              if (!summary.modified) return;
              const index = Number.isInteger(instance.source?.itemIndex) ? instance.source.itemIndex : instance.pageIndex;
              if (!(index >= 0 && index < max)) return;
              result.push({
                instanceId: instance.id,
                pageIndex: index,
                pageNumber: index + 1,
                tags: summary.tags,
              });
            });
            result.sort((a, b) => a.pageIndex - b.pageIndex);
            this._modifiedCache = {
              revision: this._overrideRevision,
              instances,
              instancesLength: instances.length,
              max,
              result,
            };
            return result.slice();
          },

          _formatModifiedPageNumbers: function (modifiedPages, maxVisible = 4) {
            const numbers = modifiedPages.map((item) => item.pageNumber);
            if (numbers.length <= maxVisible) return `第 ${numbers.join("、")} 页`;
            return `第 ${numbers.slice(0, maxVisible).join("、")} 页等 ${numbers.length} 页`;
          },

          // 序列数量是模板级规则：普通编辑与显式例外都会直接更新模板，
          // 分页只读取模板，不再让某个实例遗留的 serialConfig 覆盖影响总页数。
          getEffectiveSerialCount: function () {
            const template = this.state.templateData;
            if (!template || !Array.isArray(template.objects)) return 0;
            let overall = 0;
            template.objects.forEach((obj) => {
              if (!obj?.isSerialNumber) return;
              const count = Number(obj.serialConfig?.generateCount) || 1;
              if (count > overall) overall = count;
            });
            return overall;
          },

          _isPageContentLockedObject: function (obj) {
            return !!(
              obj &&
              (obj.dataBinding?.type === "variable" ||
                obj.isDynamicDate ||
                obj.isDynamicPageNum ||
                obj.isSerialNumber)
            );
          },

          _isDerivedContentObject: function (obj) {
            return this._isPageContentLockedObject(obj) || !!(obj && obj.syncMode === "ref" && obj.refId);
          },

          _isPageContentLockedCell: function (cell) {
            return !!(cell && cell.dataBinding?.type === "variable");
          },

          _isDerivedContentCell: function (cell) {
            return this._isPageContentLockedCell(cell) || !!(cell && cell.syncMode === "ref" && cell.refId);
          },

          // 静态文字/单元格的修改属于模板；由字段、日期、页码、份数、条码等驱动的
          // 手工内容覆盖只属于当前实例，不能被烘焙进模板
          _classifyContentOverride: function (target, patch) {
            const promoted = {};
            const retained = {};
            if (!target || !patch) return { promoted, retained };
            ["prefixRaw", "suffixRaw"].forEach((key) => {
              if (patch[key] !== undefined) promoted[key] = patch[key];
            });
            if (!target.isTable && patch.rawContent !== undefined) {
              if (this._isDerivedContentObject(target)) {
                if (this._isPageContentLockedObject(target)) retained.rawContent = patch.rawContent;
              } else {
                promoted.rawContent = patch.rawContent;
              }
            }
            if (patch.cells && target.isTable && target.tableData?.cells) {
              const promotedCells = {};
              const retainedCells = {};
              Object.keys(patch.cells).forEach((key) => {
                const entry = patch.cells[key];
                if (!entry || entry.text === undefined) return;
                const [rowIndex, colIndex] = key.split(":").map(Number);
                const cell = target.tableData.cells?.[rowIndex]?.[colIndex];
                if (!cell || this._isDerivedContentCell(cell)) {
                  if (cell && this._isPageContentLockedCell(cell)) retainedCells[key] = { text: entry.text };
                  return;
                }
                promotedCells[key] = { text: entry.text };
              });
              if (Object.keys(promotedCells).length) promoted.cells = promotedCells;
              if (Object.keys(retainedCells).length) retained.cells = retainedCells;
            }
            return { promoted, retained };
          },

          // 只取用户可编辑的设计属性，过滤渲染过程生成的字段
          _templatePropPatch: function (target, patch) {
            const clean = {};
            if (!target || !patch) return clean;
            const alwaysSkip = new Set([
              "id",
              "text",
              "rawContent",
              "prefix",
              "suffix",
              "prefixRaw",
              "suffixRaw",
              "dataBinding",
              "batchInstanceId",
              "templateObjectId",
              "batchLabelOrigin",
              "selectable",
              "evented",
              "editable",
            ]);
            Object.keys(patch).forEach((key) => {
              if (alwaysSkip.has(key)) return;
              if (target.isBarcode && ["objects", "width", "height"].includes(key)) return;
              let value = patch[key];
              if (typeof value === "string" && value.startsWith("blob:")) return;
              if (key === "barcodeConfig" && value && typeof value === "object") {
                const cfg = this._clone(value);
                if (this._isDerivedContentObject(target) && target.barcodeConfig?.text !== undefined) {
                  cfg.text = target.barcodeConfig.text;
                }
                value = cfg;
              }
              if (key === "tableData" && target.isTable && value && typeof value === "object") {
                const table = this._clone(value);
                const oldCells = target.tableData?.cells || [];
                (table.cells || []).forEach((row, rowIndex) => {
                  (row || []).forEach((cell, colIndex) => {
                    if (!cell || !this._isDerivedContentCell(cell)) return;
                    const oldCell = oldCells[rowIndex]?.[colIndex];
                    cell.text = oldCell ? oldCell.text : "";
                  });
                });
                value = table;
              }
              const cloned = this._clone(value);
              if (this._same(target[key], cloned)) return;
              clean[key] = cloned;
            });
            return clean;
          },

          _hasPromotableOverrides: function (instance) {
            if (!instance || !this.state.templateData) return false;
            const overrides = instance.overrides || {};
            const objects = this.state.templateData.objects || [];
            const byId = new Map(objects.map((obj) => [obj.id, obj]));
            if ((overrides.added || []).some((obj) => obj && obj.id)) return true;
            if ((overrides.removedIds || []).some((id) => byId.has(id))) return true;
            if ((overrides.order || []).length) return true;
            if (Object.keys(overrides.binding || {}).some((id) => byId.has(id))) return true;
            if (
              Object.keys(overrides.props || {}).some((id) => {
                const target = byId.get(id);
                return !!target && Object.keys(this._templatePropPatch(target, overrides.props[id] || {})).length > 0;
              })
            ) {
              return true;
            }
            return Object.keys(overrides.content || {}).some((id) => {
              const target = byId.get(id);
              if (!target) return false;
              return Object.keys(this._classifyContentOverride(target, overrides.content[id] || {}).promoted).length > 0;
            });
          },

          // 把活动页的修改差异提升到原始模板，而不是把解析、渲染后的画布复制进模板
          _collectTemplatePromotion: function (instance) {
            if (!instance || !this.state.templateData) return null;
            const template = this._sanitizeTemplateData(this.state.templateData);
            template.objects = Array.isArray(template.objects) ? template.objects : [];
            const overrides = this._clone(instance.overrides || this._emptyOverrides());
            const retained = this._emptyOverrides();
            const byId = new Map(template.objects.map((obj) => [obj.id, obj]));
            let changed = false;
            const applied = {
              binding: new Set(),
              props: {},
              content: {},
              cells: {},
              addedIds: new Set(),
              removedIds: new Set(),
              order: false,
            };

            Object.keys(overrides.binding || {}).forEach((id) => {
              const target = byId.get(id);
              if (!target) return;
              const binding = overrides.binding[id];
              if (binding === null || binding === undefined) delete target.dataBinding;
              else target.dataBinding = this._clone(binding);
              applied.binding.add(id);
              changed = true;
            });

            Object.keys(overrides.props || {}).forEach((id) => {
              const target = byId.get(id);
              if (!target) return;
              const patch = this._templatePropPatch(target, overrides.props[id] || {});
              if (!Object.keys(patch).length) return;
              this._deepMerge(target, patch);
              applied.props[id] = Object.keys(patch);
              changed = true;
            });

            Object.keys(overrides.content || {}).forEach((id) => {
              const target = byId.get(id);
              if (!target) return;
              const parts = this._classifyContentOverride(target, overrides.content[id] || {});
              if (Object.keys(parts.retained).length) retained.content[id] = this._clone(parts.retained);
              const patch = parts.promoted;
              if (!Object.keys(patch).length) return;
              const contentApplied = { keys: new Set(), cells: new Set() };
              if (patch.prefixRaw !== undefined) {
                target.prefixRaw = patch.prefixRaw;
                target.prefix = patch.prefixRaw;
                contentApplied.keys.add("prefixRaw");
                changed = true;
              }
              if (patch.suffixRaw !== undefined) {
                target.suffixRaw = patch.suffixRaw;
                target.suffix = patch.suffixRaw;
                contentApplied.keys.add("suffixRaw");
                changed = true;
              }
              if (patch.rawContent !== undefined) {
                target.rawContent = patch.rawContent;
                const pre = target.prefixRaw !== undefined ? target.prefixRaw : target.prefix || "";
                const suf = target.suffixRaw !== undefined ? target.suffixRaw : target.suffix || "";
                if (["i-text", "textbox", "text"].includes(target.type)) target.text = pre + patch.rawContent + suf;
                if (target.isBarcode && target.barcodeConfig) target.barcodeConfig.text = pre + patch.rawContent + suf;
                contentApplied.keys.add("rawContent");
                changed = true;
              }
              if (patch.cells) {
                Object.keys(patch.cells).forEach((key) => {
                  const [rowIndex, colIndex] = key.split(":").map(Number);
                  const cell = target.tableData?.cells?.[rowIndex]?.[colIndex];
                  const text = patch.cells[key]?.text;
                  if (!cell || text === undefined) return;
                  cell.text = text;
                  contentApplied.cells.add(key);
                  changed = true;
                });
              }
              applied.content[id] = contentApplied;
            });

            const removed = new Set(overrides.removedIds || []);
            if (removed.size) {
              const before = template.objects.length;
              template.objects = template.objects.filter((obj) => {
                if (!removed.has(obj.id)) return true;
                applied.removedIds.add(obj.id);
                return false;
              });
              if (template.objects.length !== before) changed = true;
            }

            const usedIds = new Set(template.objects.map((obj) => obj.id).filter(Boolean));
            (overrides.added || []).forEach((obj) => {
              if (!obj) return;
              const originalId = obj.id || "";
              const copy = this._sanitizeTemplateObject(this._clone(obj));
              delete copy.batchInstanceId;
              delete copy.batchLabelOrigin;
              delete copy.templateObjectId;
              if (!copy.id || usedIds.has(copy.id)) copy.id = this._newId();
              usedIds.add(copy.id);
              applied.addedIds.add(originalId);
              template.objects.push(copy);
              changed = true;
            });

            const order = (overrides.order || []).filter((id) => byId.has(id) || usedIds.has(id));
            if (order.length) {
              const ordered = [];
              const seen = new Set();
              order.forEach((id) => {
                const obj = template.objects.find((item) => item.id === id);
                if (obj && !seen.has(id)) {
                  ordered.push(obj);
                  seen.add(id);
                }
              });
              template.objects.forEach((obj) => {
                if (!seen.has(obj.id)) {
                  ordered.push(obj);
                  seen.add(obj.id);
                }
              });
              const oldOrder = template.objects.map((obj) => obj.id);
              if (ordered.some((obj, index) => obj.id !== oldOrder[index])) {
                changed = true;
                applied.order = true;
              }
              template.objects = ordered;
            }

            return { template, retained, changed, applied };
          },

          // 模板更新后，把其他实例已有的覆盖重新对照新模板归一化，避免冗余覆盖造成假阳性标记
          _rebaseInactiveInstances: function (activeId) {
            (this.state.instances || []).forEach((instance) => {
              if (instance.id === activeId) return;
              if (!this._hasOverrides(instance)) {
                instance._baseline = null;
                return;
              }
              const previous = instance._baseline || null;
              const resolved = this.resolveInstance(instance);
              const base = this.resolveInstance({ ...instance, overrides: this._emptyOverrides() });
              instance.overrides = this._captureDiff(resolved, base, instance, previous);
              instance._baseline = null;
            });
          },

          contentOverrideOf: function (obj) {
            if (!obj) return null;
            const instance = this.state.instances.find((item) => item.id === this.state.activeInstanceId);
            if (!instance) return null;
            const id = obj.templateObjectId || obj.id;
            if (!id) return null;
            return instance.overrides?.content?.[id] || null;
          },

          // 被单独改过内容的元素不再跟随数据源刷新
          isContentLocked: function (obj) {
            const override = this.contentOverrideOf(obj);
            return !!override && override.rawContent !== undefined;
          },

          cellOverridesOf: function (obj) {
            const cells = this.contentOverrideOf(obj)?.cells || {};
            return new Set(Object.keys(cells).filter((key) => cells[key]?.text !== undefined));
          },

          getExceptionModeActive: function () {
            if (App.state.paperType === "label" && App.state.label.mode === "preview") return false;
            return !!this.state.activeInstanceId && this._exceptionMode.has(this.state.activeInstanceId);
          },

          toggleExceptionMode: function () {
            if (App.state.paperType === "label" && App.state.label.mode === "preview") {
              return Utils.toast("标签预览不支持单页例外，请先切换到设计模式", "info");
            }
            const instance = this.state.instances.find((item) => item.id === this.state.activeInstanceId);
            if (!instance) return Utils.toast("请先进入可编辑页面", "info");
            const turningOn = !this.getExceptionModeActive();
            if (turningOn) this._exceptionMode.add(instance.id);
            else this._exceptionMode.delete(instance.id);
            this.updateUI();
            Utils.toast(
              turningOn
                ? "已开启仅本页例外：当前页的后续修改只作用于本页；序列规则与字段绑定仍更新模板"
                : "已关闭仅本页例外：后续修改会更新模板并应用到全部页面",
              "info",
            );
          },

          // 普通模板编辑：只比较这次操作前后的画布，把用户改动的设计差异写回模板。
          // 与 _captureDiff 不同，这里绝不把实例上已有的显式例外重新提升进模板。
          _captureEditDiff: function (current, previous, instance) {
            const overrides = this._emptyOverrides();
            if (!current || !previous) return overrides;
            const currentById = new Map((current.objects || []).map((obj) => [obj.id, obj]));
            const previousById = new Map((previous.objects || []).map((obj) => [obj.id, obj]));
            const liveById = new Map((App.canvas?.getObjects?.() || []).map((obj) => [obj.id, obj]));
            previousById.forEach((obj, id) => {
              if (!currentById.has(id)) overrides.removedIds.push(id);
            });
            currentById.forEach((obj, id) => {
              if (!previousById.has(id)) overrides.added.push(this._sanitizeTemplateObject(this._clone(obj)));
            });
            const skip = new Set([
              "id",
              "selectable",
              "evented",
              "editable",
              "text",
              "rawContent",
              "prefix",
              "suffix",
              "prefixRaw",
              "suffixRaw",
              "dataBinding",
              "batchInstanceId",
              "templateObjectId",
              "batchLabelOrigin",
            ]);
            currentById.forEach((currentObj, id) => {
              const previousObj = previousById.get(id);
              if (!previousObj) return;
              const propPatch = {};
              const runtimeKeys = this._runtimePropKeys(currentObj, previousObj);
              const liveObj = liveById.get(id) || currentObj;
              const keys = new Set([...Object.keys(currentObj), ...Object.keys(previousObj)]);
              keys.forEach((key) => {
                if (skip.has(key)) return;
                const isTextObject = ["i-text", "textbox", "text"].includes(currentObj.type);
                if (isTextObject && key === "width" && !liveObj.__batchManualWidth) return;
                if (isTextObject && key === "height" && !liveObj.__batchManualHeight) return;
                if (runtimeKeys.always.has(key)) return;
                if (runtimeKeys.compared.has(key)) {
                  let runtimeUnchanged = this._same(currentObj[key], previousObj[key]);
                  if (
                    ["width", "height", "scaleX", "scaleY"].includes(key) &&
                    currentObj.type === "image" &&
                    previousObj.type === "image"
                  ) {
                    const visual = (obj) => ({
                      w: (Number(obj.width) || 0) * (Number(obj.scaleX) || 0),
                      h: (Number(obj.height) || 0) * (Number(obj.scaleY) || 0),
                    });
                    const now = visual(currentObj);
                    const before = visual(previousObj);
                    const resized =
                      Math.abs(now.w - before.w) > Math.max(0.05, Math.abs(before.w) * 0.001) ||
                      Math.abs(now.h - before.h) > Math.max(0.05, Math.abs(before.h) * 0.001);
                    runtimeUnchanged = !resized;
                  }
                  if (!runtimeUnchanged && key === "barcodeConfig" && currentObj[key] && previousObj[key]) {
                    const currentConfig = this._clone(currentObj[key]);
                    const previousConfig = this._clone(previousObj[key]);
                    delete currentConfig.text;
                    delete previousConfig.text;
                    runtimeUnchanged = this._same(currentConfig, previousConfig);
                  }
                  if (runtimeUnchanged) return;
                }
                if (!this._same(currentObj[key], previousObj[key])) propPatch[key] = this._clone(currentObj[key]);
              });
              if (Object.keys(propPatch).length) overrides.props[id] = propPatch;

              if (!this._same(currentObj.dataBinding, previousObj.dataBinding)) {
                overrides.binding[id] = this._clone(currentObj.dataBinding || null);
              }

              const content = {};
              ["prefixRaw", "suffixRaw"].forEach((key) => {
                if (!this._same(currentObj[key], previousObj[key])) content[key] = currentObj[key];
              });
              const currentRaw = currentObj.rawContent !== undefined ? currentObj.rawContent : this._rawText(currentObj);
              const previousRaw = previousObj.rawContent !== undefined ? previousObj.rawContent : this._rawText(previousObj);
              if (!this._same(currentRaw, previousRaw)) content.rawContent = currentRaw;
              if (currentObj.tableData?.cells && previousObj.tableData?.cells) {
                const cells = {};
                currentObj.tableData.cells.forEach((row, rowIndex) => {
                  row.forEach((cell, colIndex) => {
                    const previousCell = previousObj.tableData.cells?.[rowIndex]?.[colIndex];
                    if (!cell || !previousCell || cell.text === previousCell.text) return;
                    const expected = cell.dataBinding?.type === "variable"
                      ? this._fieldValue(cell.dataBinding.sheet || instance.source?.sheet, instance.source?.rowIndex || 0, cell.dataBinding.field)
                      : null;
                    if (expected !== null && String(cell.text) === String(expected)) return;
                    cells[`${rowIndex}:${colIndex}`] = { text: cell.text };
                  });
                });
                if (Object.keys(cells).length) content.cells = cells;
              }
              if (Object.keys(content).length) overrides.content[id] = content;
            });
            const previousOrder = (previous.objects || []).map((obj) => obj.id);
            const currentOrder = (current.objects || []).map((obj) => obj.id);
            if (!this._same(currentOrder, previousOrder)) overrides.order = currentOrder;
            return overrides;
          },

          // 序列/页码/日期/字段绑定更新时，画布文字会随新规则重算；这部分文字变化不是用户手写内容
          _stripRuntimeContentChanges: function (diff, current) {
            const currentById = new Map((current.objects || []).map((obj) => [obj.id, obj]));
            Object.keys(diff.content || {}).forEach((id) => {
              const content = diff.content[id];
              if (!content) return;
              const currentObj = currentById.get(id);
              const props = diff.props?.[id] || {};
              const bindingChanged = Object.prototype.hasOwnProperty.call(diff.binding || {}, id);
              const configKeys = ["serialConfig", "isSerialNumber", "pageConfig", "isDynamicPageNum", "dateConfig", "isDynamicDate", "barcodeConfig"];
              const configChanged = bindingChanged || configKeys.some((key) => Object.prototype.hasOwnProperty.call(props, key));
              if (content.rawContent !== undefined && currentObj && this._isPageContentLockedObject(currentObj) && configChanged) {
                delete content.rawContent;
              }
              if (!Object.keys(content).length) delete diff.content[id];
            });
          },

          _hasIgnoredDerivedContent: function (diff, current) {
            const templateById = new Map((this.state.templateData?.objects || []).map((obj) => [obj.id, obj]));
            const currentById = new Map((current.objects || []).map((obj) => [obj.id, obj]));
            let ignored = false;
            Object.keys(diff.content || {}).forEach((id) => {
              const patch = diff.content[id] || {};
              const target = templateById.get(id) || currentById.get(id);
              if (!target) return;
              if (patch.rawContent !== undefined && this._isDerivedContentObject(target)) ignored = true;
              if (patch.cells && target.isTable) {
                Object.keys(patch.cells).forEach((key) => {
                  const [rowIndex, colIndex] = key.split(":").map(Number);
                  const cell = target.tableData?.cells?.[rowIndex]?.[colIndex];
                  if (!cell || this._isDerivedContentCell(cell)) ignored = true;
                });
              }
            });
            return ignored;
          },

          _clearActiveOverridesForAppliedEdit: function (instance, applied) {
            this._touchOverrides();
            if (!instance || !applied || !instance.overrides) return;
            const ov = instance.overrides;
            ov.props ||= {};
            ov.content ||= {};
            ov.binding ||= {};
            ov.added ||= [];
            ov.removedIds ||= [];
            (applied.binding || new Set()).forEach((id) => {
              delete ov.binding[id];
            });
            Object.keys(applied.props || {}).forEach((id) => {
              const patch = ov.props[id];
              if (!patch) return;
              (applied.props[id] || []).forEach((key) => {
                delete patch[key];
              });
              if (!Object.keys(patch).length) delete ov.props[id];
            });
            Object.keys(applied.content || {}).forEach((id) => {
              const patch = ov.content[id];
              if (!patch) return;
              const info = applied.content[id];
              (info.keys || new Set()).forEach((key) => {
                delete patch[key];
              });
              if (patch.cells && info.cells?.size) {
                info.cells.forEach((key) => {
                  delete patch.cells[key];
                });
                if (!Object.keys(patch.cells).length) delete patch.cells;
              }
              if (!Object.keys(patch).length) delete ov.content[id];
            });
            (applied.addedIds || new Set()).forEach((id) => {
              if (!id) return;
              ov.added = ov.added.filter((obj) => obj.id !== id);
              ov.removedIds = ov.removedIds.filter((item) => item !== id);
            });
            (applied.removedIds || new Set()).forEach((id) => {
              ov.removedIds = ov.removedIds.filter((item) => item !== id);
            });
            if (applied.order) ov.order = [];
          },

          _reconcileAfterTemplateChange: function (instance) {
            const totalPages = Math.max(1, App.dataSource.calculateTotalPages());
            let pageIndex = Math.max(0, Number(this.state.activePageIndex) || 0);
            let clamped = false;
            if (pageIndex > totalPages - 1) {
              pageIndex = totalPages - 1;
              clamped = true;
              this.state.activePageIndex = pageIndex;
              App.state.currentDataIndex = pageIndex;
            }
            this.reconcileInstances(totalPages);
            (this.state.instances || []).forEach((other) => {
              if (other.id !== instance.id) other._baseline = null;
            });
            this.updateUI();
            if (App.dataSource?.updateNavUI) App.dataSource.updateNavUI();
            return { totalPages, clamped };
          },

          _commitTemplateEdit: function (instance, current) {
            const previous = instance._baseline;
            const diff = this._captureEditDiff(current, previous, instance);
            this._stripRuntimeContentChanges(diff, current);
            const ignoredDerived = this._hasIgnoredDerivedContent(diff, current);
            let templateChanged = false;
            let clamped = false;
            if (this._hasOverrides({ overrides: diff })) {
              const promotion = this._collectTemplatePromotion({ ...instance, overrides: diff });
              if (promotion?.changed) {
                this.state.templateData = this._sanitizeTemplateData(promotion.template);
                this.state.templateRevision = Math.max(1, this.state.templateRevision || 0) + 1;
                this._clearActiveOverridesForAppliedEdit(instance, promotion.applied);
                templateChanged = true;
                clamped = this._reconcileAfterTemplateChange(instance).clamped;
              }
            }
            instance._baseline = current;
            if (!templateChanged) this.updateUI();
            // 普通模板编辑是高频操作，不再每次保存都弹“已应用到全部页面”。
            // 只有需要用户注意的例外情况（绑定字段手写内容被恢复）才给出提示。
            let message = "";
            if (ignoredDerived) {
              message = templateChanged
                ? "设计修改已应用到全部页面；绑定字段的手写内容未写入模板，已恢复当前行显示"
                : "绑定字段的内容由数据源驱动，已恢复当前行显示；如需仅本页改写，请先开启“仅本页例外”";
            }
            return {
              changed: templateChanged,
              templateChanged,
              ignoredDerived,
              needsReload: ignoredDerived || clamped,
              message,
              toastType: "info",
            };
          },

          // 显式“仅本页例外”：版式、增删、顺序与绑定内容只写入当前实例覆盖；
          // 字段绑定、序列规则和前后缀仍按模板级规则处理，避免再次留下会压住模板的旧覆盖。
          _commitExplicitEdit: function (instance, current) {
            const previous = instance._baseline;
            const liveDiff = this._captureEditDiff(current, previous, instance);
            const templateOnly = this._emptyOverrides();
            Object.keys(liveDiff.binding || {}).forEach((id) => {
              templateOnly.binding[id] = this._clone(liveDiff.binding[id]);
            });
            Object.keys(liveDiff.props || {}).forEach((id) => {
              const patch = liveDiff.props[id] || {};
              const rulePatch = {};
              ["isSerialNumber", "serialConfig"].forEach((key) => {
                if (Object.prototype.hasOwnProperty.call(patch, key)) rulePatch[key] = this._clone(patch[key]);
              });
              if (Object.keys(rulePatch).length) templateOnly.props[id] = rulePatch;
            });
            Object.keys(liveDiff.content || {}).forEach((id) => {
              const patch = liveDiff.content[id] || {};
              const rulePatch = {};
              if (patch.prefixRaw !== undefined) rulePatch.prefixRaw = patch.prefixRaw;
              if (patch.suffixRaw !== undefined) rulePatch.suffixRaw = patch.suffixRaw;
              if (Object.keys(rulePatch).length) templateOnly.content[id] = rulePatch;
            });
            let templateChanged = false;
            let clamped = false;
            if (this._hasOverrides({ overrides: templateOnly })) {
              const promotion = this._collectTemplatePromotion({ ...instance, overrides: templateOnly });
              if (promotion?.changed) {
                this.state.templateData = this._sanitizeTemplateData(promotion.template);
                this.state.templateRevision = Math.max(1, this.state.templateRevision || 0) + 1;
                this._clearActiveOverridesForAppliedEdit(instance, promotion.applied);
                templateChanged = true;
                clamped = this._reconcileAfterTemplateChange(instance).clamped;
              }
            }
            const defaultInstance = { ...instance, overrides: this._emptyOverrides() };
            const defaultCanvas = this.resolveInstance(defaultInstance);
            const overrides = this._captureDiff(current, defaultCanvas, instance, previous);
            // 普通文字的本页内容需要独立保存。即使模板后来恰好改成相同文字，
            // 重新采集其他属性时也不能丢掉这份内容，否则下次模板改字会覆盖本页。
            const currentById = new Map((current.objects || []).map((obj) => [obj.id, obj]));
            const previousContent = instance.overrides?.content || {};
            currentById.forEach((obj, id) => {
              if (obj.isSerialNumber) {
                if (overrides.content[id]) {
                  delete overrides.content[id].rawContent;
                  if (!Object.keys(overrides.content[id]).length) delete overrides.content[id];
                }
                return;
              }
              if (!["i-text", "textbox", "text"].includes(obj.type)) return;
              const edit = liveDiff.content?.[id];
              const saved = previousContent[id];
              let raw = saved?.rawContent;
              if (edit && Object.prototype.hasOwnProperty.call(edit, "rawContent")) {
                const expected = this._expectedRaw(obj, instance);
                const runtimeValue = expected !== null && String(edit.rawContent ?? "") === String(expected);
                // 绑定字段/动态文本随数据刷新产生的值不是手写内容：只改样式时不能把它锁成单页内容覆盖，否则重连数据源后不再刷新。
                raw = runtimeValue ? undefined : edit.rawContent;
              }
              if (raw === undefined) {
                if (overrides.content[id]) {
                  delete overrides.content[id].rawContent;
                  if (!Object.keys(overrides.content[id]).length) delete overrides.content[id];
                }
                return;
              }
              overrides.content[id] ||= {};
              overrides.content[id].rawContent = raw;
            });
            Object.keys(overrides.props || {}).forEach((id) => {
              const patch = overrides.props[id];
              if (!patch) return;
              delete patch.serialConfig;
              delete patch.isSerialNumber;
              if (!Object.keys(patch).length) delete overrides.props[id];
            });
            const previousOverrides = JSON.stringify(instance.overrides || this._emptyOverrides());
            instance.overrides = overrides;
            instance._baseline = current;
            const exceptionChanged = previousOverrides !== JSON.stringify(overrides || {});
            if (!templateChanged) this.updateUI();
            // 开关本身已有状态高亮，例外面板也会即时更新，不再为每次修改重复弹提示。
            return { changed: templateChanged || exceptionChanged, templateChanged, needsReload: clamped };
          },

          commitActiveEdit: function () {
            if (App.state.paperType === "label" && App.state.label.mode === "preview") return { changed: false };
            const instance = this.state.instances.find((item) => item.id === this.state.activeInstanceId);
            if (!instance || !instance._baseline) return { changed: false };
            const current = this._canvasJson();
            if (this.getExceptionModeActive()) return this._commitExplicitEdit(instance, current);
            return this._commitTemplateEdit(instance, current);
          },

          // 所有需要“先保存当前页”的入口都走统一提交：普通模式写模板，只有显式例外模式写覆盖
          captureActive: function () {
            if (this._loading || App.history.locked) return { changed: false };
            if (App.state.paperType === "label") return { changed: false };
            if (!this.state.templateData) return { changed: false };
            if (!this.state.activeInstanceId) this.ensureActivePageBaseline();
            return this.commitActiveEdit();
          },

          reloadActiveFromTemplate: async function () {
            if (App.state.paperType === "label" && App.state.label.mode === "preview") return;
            if (!this.state.templateData) return;
            const wasLocked = App.history.locked;
            App.history.locked = true;
            try {
              this._forceReload = true;
              await App.dataSource.renderPage(this.state.activePageIndex || App.state.currentDataIndex || 0);
            } catch (error) {
              console.warn("刷新模板页面失败", error);
            } finally {
              App.history.locked = wasLocked;
              this.updateUI();
            }
          },

          restoreDesignSnapshot: async function (snapshot) {
            if (!snapshot || !snapshot.templateData) return;
            this.state.templateData = this._sanitizeTemplateData(snapshot.templateData);
            this._assignObjectIds(this.state.templateData.objects || []);
            this.state.templateRevision = snapshot.templateRevision || 1;
            if (snapshot.templateId) this.state.templateId = snapshot.templateId;
            const savedOverrides = snapshot.overrides || {};
            (this.state.instances || []).forEach((instance) => {
              instance.overrides = savedOverrides[instance.id]
                ? this._sanitizeOverridesForStorage(this._clone(savedOverrides[instance.id]))
                : this._emptyOverrides();
              instance._baseline = null;
            });
            await this.reloadActiveFromTemplate();
          },


          captureLabelObject: function (obj) {
	            if (this._rendering) return;
            if (!obj || !obj.batchInstanceId) return;
            const instance = this.state.instances.find((item) => item.id === obj.batchInstanceId);
            if (!instance) return;
            const templateId = obj.templateObjectId || obj.id;
            const overrides = this._clone(instance.overrides || {});
            overrides.props ||= {};
            overrides.content ||= {};
            overrides.binding ||= {};
            overrides.added ||= [];
            overrides.removedIds ||= [];
            overrides.order ||= [];
	            const defaultInstance = {
	              ...instance,
	              overrides: { props: {}, content: {}, binding: {}, added: [], removedIds: [], order: [] },
	            };
	            const defaultObj = this.resolveInstance(defaultInstance, App.tools._getLabelSerialRenderContext()).objects.find((item) => item.id === templateId);
	            if (!defaultObj) {
	              const local = obj.toObject(CUSTOM_PROPS);
	              local.left -= obj.batchLabelOrigin?.x || 0;
	              local.top -= obj.batchLabelOrigin?.y || 0;
	              const index = overrides.added.findIndex((item) => item.id === templateId);
	              if (index >= 0) overrides.added[index] = local;
	              else overrides.added.push(local);
	              instance.overrides = overrides;
	              this.state.activeInstanceId = instance.id;
	              this.updateUI();
	              App.draft.schedule();
	              return;
	            }

	            const props = {};
	            const editableProps = [
              "left",
              "top",
              "scaleX",
              "scaleY",
              "angle",
              "opacity",
              "fill",
              "stroke",
              "strokeWidth",
              "strokeDashArray",
              "rx",
              "ry",
              "fontFamily",
              "fontSize",
              "fontWeight",
              "fontStyle",
              "textAlign",
              "lineHeight",
              "charSpacing",
              "width",
              "height",
              "backgroundColor",
              "textBackgroundColor",
              "lockMovementX",
              "lockMovementY",
              "hasControls",
              "tableData",
              "barcodeConfig",
	            ];
	            editableProps.forEach((key) => {
	              if (obj[key] === undefined || defaultObj[key] === undefined) return;
	              const isTextObject = ["i-text", "textbox", "text"].includes(obj.type);
	              if (isTextObject && key === "width" && !obj.__batchManualWidth) return;
	              if (isTextObject && key === "height" && !obj.__batchManualHeight) return;
	              let currentValue = this._clone(obj[key]);
	              if (key === "left") currentValue -= obj.batchLabelOrigin?.x || 0;
	              if (key === "top") currentValue -= obj.batchLabelOrigin?.y || 0;
	              if (!this._same(currentValue, defaultObj[key])) props[key] = currentValue;
	            });
	            if (Object.keys(props).length) overrides.props[templateId] = props;
	            else delete overrides.props[templateId];

	            if (obj.dataBinding && !this._same(obj.dataBinding, defaultObj.dataBinding)) {
	              overrides.binding[templateId] = this._clone(obj.dataBinding);
	            } else {
	              delete overrides.binding[templateId];
	            }

	            const content = {};
	            const currentRaw = obj.rawContent !== undefined ? obj.rawContent : this._rawText(obj);
	            const defaultRaw = defaultObj.rawContent !== undefined ? defaultObj.rawContent : this._rawText(defaultObj);
	            if (!this._same(currentRaw, defaultRaw)) content.rawContent = currentRaw;
	            const currentPrefix = obj.prefixRaw !== undefined ? obj.prefixRaw : obj.prefix || "";
	            const defaultPrefix = defaultObj.prefixRaw !== undefined ? defaultObj.prefixRaw : defaultObj.prefix || "";
	            if (!this._same(currentPrefix, defaultPrefix)) content.prefixRaw = currentPrefix;
	            const currentSuffix = obj.suffixRaw !== undefined ? obj.suffixRaw : obj.suffix || "";
	            const defaultSuffix = defaultObj.suffixRaw !== undefined ? defaultObj.suffixRaw : defaultObj.suffix || "";
	            if (!this._same(currentSuffix, defaultSuffix)) content.suffixRaw = currentSuffix;
	            if (obj.tableData?.cells && defaultObj.tableData?.cells) {
	              const cells = {};
	              obj.tableData.cells.forEach((row, rowIndex) => {
	                row.forEach((cell, colIndex) => {
	                  const defaultCell = defaultObj.tableData.cells[rowIndex]?.[colIndex];
	                  if (cell && defaultCell && !this._same(cell.text, defaultCell.text)) {
	                    cells[`${rowIndex}:${colIndex}`] = { text: cell.text };
	                  }
	                });
	              });
	              if (Object.keys(cells).length) content.cells = cells;
	            }
	            if (Object.keys(content).length) overrides.content[templateId] = content;
	            else delete overrides.content[templateId];
            instance.overrides = overrides;
            this.state.activeInstanceId = instance.id;
            this.updateUI();
            App.draft.schedule();
          },

          captureLabelSelection: function () {
            if (App.state.paperType !== "label" || App.state.label.mode !== "preview") return;
            const obj = App.canvas.getActiveObject();
            if (obj && !obj.type?.startsWith("activeSelection")) this.captureLabelObject(obj);
          },

	          ensureLabelHistory: function (instanceId) {
	            if (!instanceId) return;
	            if (!this._labelHistory[instanceId]) {
	              const instance = this.state.instances.find((item) => item.id === instanceId);
	              if (!instance) return;
	              const snapshot = JSON.stringify(instance.overrides || {});
	              this._labelHistory[instanceId] = { stack: [snapshot], index: 0 };
	            }
	            this.state.activeInstanceId = instanceId;
	            App.history.updateUI();
	          },

	          recordLabelHistory: function (instanceId) {
	            if (!instanceId) return;
	            const instance = this.state.instances.find((item) => item.id === instanceId);
	            if (!instance) return;
	            this.ensureLabelHistory(instanceId);
	            const history = this._labelHistory[instanceId];
	            const snapshot = JSON.stringify(instance.overrides || {});
	            if (history.stack[history.index] === snapshot) return;
	            history.stack = history.stack.slice(0, history.index + 1);
	            history.stack.push(snapshot);
	            if (history.stack.length > 20) history.stack.shift();
	            history.index = history.stack.length - 1;
	            App.history.updateUI();
	          },

	          _enqueueLabelHistory: function (action) {
	            const task = this._labelHistoryChain.catch(() => {}).then(() => action.call(this));
	            this._labelHistoryChain = task.catch(() => {});
	            return task;
	          },

	          undoLabel: function () {
	            if (App.ui && typeof App.ui.isInteractionBusy === "function" && App.ui.isInteractionBusy()) {
	              App.ui.notifyInteractionBusy();
	              return Promise.resolve(false);
	            }
	            return this._enqueueLabelHistory(this._undoLabelNow);
	          },

	          _undoLabelNow: async function () {
	            const id = this.state.activeInstanceId;
	            const history = this._labelHistory[id];
	            const instance = this.state.instances.find((item) => item.id === id);
	            if (!history || !instance || history.index <= 0) return;
	            history.index--;
	            instance.overrides = this._clone(JSON.parse(history.stack[history.index]));
	            await App.label.renderPreview();
	            App.history.updateUI();
	            App.draft.schedule();
	          },

	          redoLabel: function () {
	            if (App.ui && typeof App.ui.isInteractionBusy === "function" && App.ui.isInteractionBusy()) {
	              App.ui.notifyInteractionBusy();
	              return Promise.resolve(false);
	            }
	            return this._enqueueLabelHistory(this._redoLabelNow);
	          },

	          _redoLabelNow: async function () {
	            const id = this.state.activeInstanceId;
	            const history = this._labelHistory[id];
	            const instance = this.state.instances.find((item) => item.id === id);
	            if (!history || !instance || history.index >= history.stack.length - 1) return;
	            history.index++;
	            instance.overrides = this._clone(JSON.parse(history.stack[history.index]));
	            await App.label.renderPreview();
	            App.history.updateUI();
	            App.draft.schedule();
	          },

	          captureLabelInstance: function (instanceId) {
	            if (!instanceId || App.state.label.mode !== "preview") return;
	            App.canvas
	              .getObjects()
	              .filter((obj) => obj.batchInstanceId === instanceId && !obj.isGrid)
	              .forEach((obj) => this.captureLabelObject(obj));
	          },

	          // 标签预览里的序列规则属于模板级设置：修改的是整条序列，不应固化成当前标签的一段文字。
          // 写回模板并同步设计态内容，同时清理旧逻辑留在实例上的序列文字覆盖，让全部标签按新规则重排。
          updateLabelSerialRule: function (templateId, config) {
            this._touchOverrides();
            if (!templateId || !config) return null;
            const rule = this._clone(config);
            const updateObjects = (objects) => {
              (objects || []).forEach((obj) => {
                if (!obj) return;
                if (obj.id === templateId) {
                  obj.isSerialNumber = true;
                  obj.serialConfig = this._clone(rule);
                }
                if (Array.isArray(obj.objects)) updateObjects(obj.objects);
              });
            };
            if (this.state.templateData) updateObjects(this.state.templateData.objects);
            const design = App.state.label.designContent;
            if (design && typeof design === "object") updateObjects(design.objects);
            this.state.templateRevision = Math.max(1, this.state.templateRevision || 0) + 1;

            const scrubOverrides = (overrides) => {
              if (!overrides) return;
              const props = overrides.props?.[templateId];
              if (props && props.serialConfig !== undefined) {
                delete props.serialConfig;
                if (!Object.keys(props).length) delete overrides.props[templateId];
              }
              const content = overrides.content?.[templateId];
              if (content && content.rawContent !== undefined) {
                delete content.rawContent;
                if (!Object.keys(content).length) delete overrides.content[templateId];
              }
            };
            (this.state.instances || []).forEach((instance) => scrubOverrides(instance.overrides));
            // 撤销快照里也不能保留失效的序列文字，否则撤销会把它重新盖到新规则上。
            Object.keys(this._labelHistory || {}).forEach((instanceId) => {
              const history = this._labelHistory[instanceId];
              if (!history || !Array.isArray(history.stack)) return;
              history.stack = history.stack.map((snapshot) => {
                try {
                  const overrides = JSON.parse(snapshot);
                  scrubOverrides(overrides);
                  return JSON.stringify(overrides);
                } catch (error) {
                  return snapshot;
                }
              });
            });
            App.history.updateUI();
            return { templateId, config: rule };
          },

          assignAddedLabelObject: function (obj) {
            this._touchOverrides();
	            if (this._rendering || !obj || App.state.paperType !== "label" || App.state.label.mode !== "preview") return;
	            if (obj.batchInstanceId || obj.isGrid) return;
	            const cfg = App.paper.getSettings();
	            const labelW = Utils.mm2px(cfg.labelWidth);
	            const labelH = Utils.mm2px(cfg.labelHeight);
	            const gapH = Utils.mm2px(cfg.labelGapH);
	            const gapV = Utils.mm2px(cfg.labelGapV);
	            const point = obj.getCenterPoint();
	            for (let row = 0; row < cfg.labelRows; row++) {
	              for (let col = 0; col < cfg.labelCols; col++) {
	                const x = cfg.marginLeft + col * (labelW + gapH);
	                const y = cfg.marginTop + row * (labelH + gapV);
	                if (point.x < x || point.x > x + labelW || point.y < y || point.y > y + labelH) continue;
	                const globalIndex = (App.state.label.previewPage || 0) * Math.max(1, cfg.labelCols * cfg.labelRows) + row * cfg.labelCols + col;
	                const item = App.dataSource.getLabelItems()[globalIndex];
	                if (!item) continue;
	                const instance = this.instanceForLabel(item.rowIndex, item.copyIndex, App.state.label.previewPage || 0, App.dataSource.calculateTotalPages());
	                obj.batchInstanceId = instance.id;
	                obj.templateObjectId = obj.id || this._newId();
	                obj.id = obj.templateObjectId;
	                obj.batchLabelOrigin = { x, y };
	                const local = obj.toObject(CUSTOM_PROPS);
	                local.left -= x;
	                local.top -= y;
	                instance.overrides ||= {};
	                instance.overrides.added ||= [];
	                instance.overrides.removedIds = (instance.overrides.removedIds || []).filter((id) => id !== obj.id);
	                if (!instance.overrides.added.some((item) => item.id === obj.id)) instance.overrides.added.push(local);
	                this.state.activeInstanceId = instance.id;
	                App.draft.schedule();
	                return;
	              }
	            }
	          },

          markLabelRemoval: function (obj) {
            this._touchOverrides();
	            if (this._rendering) return;
            if (!obj?.batchInstanceId) return;
            const instance = this.state.instances.find((item) => item.id === obj.batchInstanceId);
            if (!instance) return;
            instance.overrides ||= {};
            instance.overrides.removedIds ||= [];
            const id = obj.templateObjectId || obj.id;
	            const addedIndex = (instance.overrides.added || []).findIndex((item) => item.id === id);
	            if (addedIndex >= 0) instance.overrides.added.splice(addedIndex, 1);
	            else if (id && !instance.overrides.removedIds.includes(id)) instance.overrides.removedIds.push(id);
            App.draft.schedule();
          },

          clearCurrentOverrides: async function () {
            if (App.state.paperType === "label" && App.state.label.mode === "preview") {
              const id = App.canvas.getActiveObject()?.batchInstanceId || this.state.activeInstanceId;
              const instance = this.state.instances.find((item) => item.id === id);
              if (!instance) return Utils.toast("请先选中一个标签", "info");
              instance.overrides = this._emptyOverrides();
              this.recordLabelHistory(instance.id);
              App.label.renderPreview();
              App.draft.schedule();
              return;
            }
            const instance = this.state.instances.find((item) => item.id === this.state.activeInstanceId);
            if (!instance) return;
            instance.overrides = this._emptyOverrides();
            instance._baseline = null;
            this._exceptionMode.delete(instance.id);
            this._forceReload = true;
            await App.dataSource.renderPage(this.state.activePageIndex || 0);
            App.history.saveTemplateState?.();
            this.updateUI();
            Utils.toast("已清除当前页的单页例外，恢复为模板默认", "success");
          },

          // 清除指定页面的显式例外，让它重新使用当前模板
          clearPageOverrides: async function (instanceId) {
            if (App.state.paperType === "label" && App.state.label.mode === "preview") return;
            const instance = this.state.instances.find((item) => item.id === instanceId);
            if (!instance || !this._hasOverrides(instance)) return;
            const pageNumber = this._pageNumberOf(instance);
            const wasActive = instance.id === this.state.activeInstanceId;
            instance.overrides = this._emptyOverrides();
            instance._baseline = null;
            if (wasActive) {
              this._exceptionMode.delete(instance.id);
              this._forceReload = true;
              await App.dataSource.renderPage(this.state.activePageIndex || 0);
            }
            App.history.saveTemplateState?.();
            this.updateUI();
            Utils.toast(`第 ${pageNumber} 页已清除单页例外，恢复为模板默认`, "success");
          },

          resetOtherPageOverrides: async function () {
            if (App.state.paperType === "label" && App.state.label.mode === "preview") return;
            const activeId = this.state.activeInstanceId;
            const targets = this.state.instances.filter((item) => item.id !== activeId && this._hasOverrides(item));
            if (!targets.length) return Utils.toast("没有其他页面的单页例外", "info");
            const pages = targets
              .map((instance) => this._pageNumberOf(instance))
              .sort((a, b) => a - b)
              .map((pageNumber) => `第 ${pageNumber} 页`)
              .join("、");
            if (!window.confirm(`确定清除其他页面的单页例外，让它们恢复为当前模板默认吗？\n${pages}`)) return;
            targets.forEach((instance) => {
              instance.overrides = this._emptyOverrides();
              instance._baseline = null;
            });
            App.history.saveTemplateState?.();
            this.updateUI();
            Utils.toast(`已清除其余 ${targets.length} 个页面的单页例外，全部使用当前模板`, "success");
          },

          // 用当前模板刷新所有页面，并清除全部显式单页例外
          resetAllOverrides: async function () {
            if (App.state.paperType === "label" && App.state.label.mode === "preview") return;
            const targets = this.state.instances.filter((item) => this._hasOverrides(item));
            if (!targets.length) return Utils.toast("当前没有单页例外，所有页面都使用模板", "info");
            if (!window.confirm("确定清除所有页面的单页例外吗？\n模板本身不会改变，清除后所有页面都会重新使用当前模板。")) return;
            this.state.instances.forEach((instance) => {
              instance.overrides = this._emptyOverrides();
              instance._baseline = null;
            });
            this._exceptionMode.clear();
            this._forceReload = true;
            await App.dataSource.renderPage(this.state.activePageIndex || 0);
            App.history.saveTemplateState?.();
            this.updateUI();
            Utils.toast(`已清除 ${targets.length} 个页面的单页例外，全部使用当前模板`, "success");
          },

          clearSelectedContentOverride: async function () {
            this._touchOverrides();
            const obj = App.canvas.getActiveObject();
            if (!obj) return;
            const instanceId = obj.batchInstanceId || this.state.activeInstanceId;
            const instance = this.state.instances.find((item) => item.id === instanceId);
            const objectId = obj.templateObjectId || obj.id;
            if (!instance || !objectId) return;
            if (instance.overrides?.content?.[objectId]) delete instance.overrides.content[objectId];
            if (App.state.paperType === "label" && App.state.label.mode === "preview") {
              await App.label.renderPreview();
            } else {
              instance._baseline = null;
              this._forceReload = true;
              await App.dataSource.renderPage(this.state.activePageIndex || 0);
              App.history.saveTemplateState?.();
              this.updateUI();
            }
            App.draft.schedule();
          },

          // 普通编辑已直接写入模板；这个按钮现在只负责用模板刷新所有页面并清除显式例外
          applyToTemplate: async function () {
            if (App.state.paperType === "label" && App.state.label.mode === "preview") {
              return Utils.toast("请先切换到设计模式修改模板", "info");
            }
            if (!this.state.activeInstanceId) return Utils.toast("请先进入可编辑页面", "info");
            this.captureActive();
            const totalPages = Math.max(1, App.dataSource.calculateTotalPages());
            const modifiedPages = this.getModifiedInstances(totalPages);
            if (!modifiedPages.length) {
              this.updateUI();
              return Utils.toast("所有页面已与模板一致，没有需要清除的单页例外", "info");
            }
            const pagesText = modifiedPages.map((item) => `第 ${item.pageNumber} 页`).join("、");
            const message = `当前模板已包含普通编辑。是否用模板刷新全部 ${totalPages} 个页面，并清除以下 ${modifiedPages.length} 个页面的单页例外？\n${pagesText}`;
            if (!window.confirm(message)) return;
            this.state.instances.forEach((instance) => {
              instance.overrides = this._emptyOverrides();
              instance._baseline = null;
            });
            this._exceptionMode.clear();
            this._forceReload = true;
            await App.dataSource.renderPage(this.state.activePageIndex || 0);
            App.history.saveTemplateState?.();
            this.updateUI();
            App.state.hasUnsavedChanges = true;
            App.draft.schedule();
            Utils.toast(`已清除 ${modifiedPages.length} 个页面的单页例外，全部 ${totalPages} 个页面使用当前模板`, "success");
          },

          _legacyEntryForPromotion: function (pending) {
            if (!pending) return null;
            const byId = pending.entries.find((entry) => entry.instanceId === pending.activeInstanceId);
            if (byId) return byId;
            const pageNumber = (Number(pending.activePageIndex) || 0) + 1;
            return pending.entries.find((entry) => entry.pageNumber === pageNumber) || null;
          },

          promptLegacyMigration: function () {
            const pending = this.state.pendingLegacy;
            if (!pending || !pending.entries.length) return Promise.resolve(null);
            const modal = document.getElementById("legacyOverrideModal");
            const summary = document.getElementById("legacyOverrideSummary");
            const promoteBtn = document.getElementById("legacyPromoteBtn");
            const pages = pending.entries.map((entry) => `第 ${entry.pageNumber} 页`).join("、");
            if (summary) {
              summary.textContent = `检测到旧版本在 ${pending.entries.length} 个页面留下了覆盖：${pages}。这些覆盖当时由普通编辑自动产生，无法可靠区分哪些是您有意的单页设置。`;
            }
            const activeEntry = this._legacyEntryForPromotion(pending);
            if (promoteBtn) {
              promoteBtn.textContent = activeEntry
                ? `以第 ${activeEntry.pageNumber} 页（当前页）为准设为全局模板`
                : "以当前页为准设为全局模板";
            }
            if (!modal) {
              const fallback = window.confirm("检测到旧版本页面覆盖。点击“确定”以当前页为准设为全局模板并清理旧覆盖，点击“取消”全部恢复模板默认。");
              return Promise.resolve(fallback ? "promote" : "reset");
            }
            modal.classList.remove("hidden");
            modal.classList.add("flex");
            return new Promise((resolve) => {
              this._legacyResolver = resolve;
            });
          },

          chooseLegacyMigration: function (choice) {
            const modal = document.getElementById("legacyOverrideModal");
            if (modal) {
              modal.classList.add("hidden");
              modal.classList.remove("flex");
            }
            const resolver = this._legacyResolver;
            this._legacyResolver = null;
            if (resolver) resolver(choice === "promote" ? "promote" : "reset");
          },

          resolveLegacyMigration: async function (choice) {
            const pending = this.state.pendingLegacy;
            if (!pending) return false;
            if (choice === "promote") {
              const entry = this._legacyEntryForPromotion(pending);
              if (!entry) {
                Utils.toast("当前页没有旧覆盖，已全部恢复为模板默认", "info");
              } else {
                const instance = this.state.instances.find((item) => item.id === entry.instanceId) || {
                  id: entry.instanceId,
                  source: { sheet: App.state.dataSource.currentSheet || "", rowIndex: 0, copyIndex: 0, copies: 1, itemIndex: 0 },
                  pageIndex: 0,
                  totalPages: 1,
                  overrides: this._emptyOverrides(),
                };
                const promotion = this._collectTemplatePromotion({ ...instance, overrides: this._clone(entry.overrides) });
                if (promotion?.changed) {
                  this.state.templateData = this._sanitizeTemplateData(promotion.template);
                  this.state.templateRevision = Math.max(1, this.state.templateRevision || 0) + 1;
                }
              }
            }
            // 无论选择哪种方式，旧逻辑自动产生的覆盖都会全部清除；新格式只保存显式单页例外
            this.state.instances.forEach((instance) => {
              instance.overrides = this._emptyOverrides();
              instance._baseline = null;
            });
            this.state.pendingLegacy = null;
            this._exceptionMode.clear();
            this._forceReload = true;
            try {
              await App.dataSource.renderPage(this.state.activePageIndex || App.state.currentDataIndex || 0);
            } catch (error) {
              console.warn("迁移后刷新页面失败", error);
            }
            this.updateUI();
            return true;
          },

          closeOverridePanel: function () {
            const panel = document.getElementById("vdpOverridePanel");
            if (panel) panel.classList.add("hidden");
            document.getElementById("vdpOverrideBadge")?.setAttribute("aria-expanded", "false");
          },

          _bindOverridePanelDismiss: function () {
            if (this._overridePanelBound) return;
            this._overridePanelBound = true;
            document.addEventListener("click", (event) => {
              const panel = document.getElementById("vdpOverridePanel");
              const badge = document.getElementById("vdpOverrideBadge");
              if (!panel || panel.classList.contains("hidden")) return;
              if (panel.contains(event.target) || badge?.contains(event.target)) return;
              this.closeOverridePanel();
            });
            document.addEventListener("keydown", (event) => {
              if (event.key !== "Escape") return;
              const panel = document.getElementById("vdpOverridePanel");
              if (panel && !panel.classList.contains("hidden")) this.closeOverridePanel();
            });
          },

          toggleOverridePanel: function () {
            if (App.state.paperType === "label" && App.state.label.mode === "preview") return;
            const panel = document.getElementById("vdpOverridePanel");
            if (!panel) return;
            if (!panel.classList.contains("hidden")) {
              this.closeOverridePanel();
              return;
            }
            this.updateUI();
            if (!this.getModifiedInstances().length) return;
            this._bindOverridePanelDismiss();
            panel.classList.remove("hidden");
            document.getElementById("vdpOverrideBadge")?.setAttribute("aria-expanded", "true");
          },

          renderOverridePanel: function (modifiedPages) {
            const panel = document.getElementById("vdpOverridePanel");
            const listEl = document.getElementById("vdpOverrideList");
            if (!panel || !listEl) return;
            if (!modifiedPages.length) {
              this.closeOverridePanel();
              return;
            }
            const activeId = this.state.activeInstanceId;
            const title = document.getElementById("vdpOverrideTitle");
            if (title) title.textContent = `单页例外（${modifiedPages.length}）`;
            listEl.innerHTML = modifiedPages
              .map((item) => {
                const isActive = item.instanceId === activeId;
                return `<div class="flex items-center gap-1 rounded-xl border ${isActive ? "border-amber-300 bg-amber-50" : "border-amber-100 bg-amber-50/40 hover:bg-amber-50"} transition">
                  <button type="button" onclick="App.batch.jumpToModifiedPage(${item.pageIndex})" class="flex-1 min-w-0 flex items-center justify-between gap-2 px-2.5 py-2 text-left rounded-xl">
                    <span class="flex flex-col min-w-0">
                      <span class="text-xs font-bold ${isActive ? "text-amber-900" : "text-amber-700"}">第 ${item.pageNumber} 页${isActive ? '<span class="ml-1 text-[9px] font-bold text-amber-600">当前</span>' : ""}</span>
                      <span class="text-[10px] text-slate-500 truncate">${item.tags.join(" · ")}</span>
                    </span>
                    <i class="ph ph-caret-right text-xs text-amber-300"></i>
                  </button>
                  <button type="button" onclick="App.batch.clearPageOverrides('${item.instanceId}')" class="mr-1 p-1.5 shrink-0 rounded-lg text-amber-500 hover:text-red-600 hover:bg-red-50 transition" title="清除第 ${item.pageNumber} 页的单页例外，恢复为模板默认">
                    <i class="ph ph-arrow-counter-clockwise text-xs"></i>
                  </button>
                </div>`;
              })
              .join("");
            const activeIndex = modifiedPages.findIndex((item) => item.instanceId === activeId);
            const pos = document.getElementById("vdpOverridePosition");
            if (pos) pos.textContent = activeIndex >= 0 ? `${activeIndex + 1} / ${modifiedPages.length} 处` : `共 ${modifiedPages.length} 个页面`;
            ["vdpPrevModifiedBtn", "vdpNextModifiedBtn"].forEach((id) => {
              const button = document.getElementById(id);
              if (button) button.disabled = modifiedPages.length < 2;
            });
            const resetOthersBtn = document.getElementById("vdpResetOthersBtn");
            if (resetOthersBtn) resetOthersBtn.disabled = !modifiedPages.some((item) => item.instanceId !== activeId);
            const resetAllBtn = document.getElementById("vdpResetAllBtn");
            if (resetAllBtn) resetAllBtn.disabled = false;
          },

          jumpToModifiedPage: async function (pageIndex, keepOpen = false) {
            if (!keepOpen) this.closeOverridePanel();
            await App.dataSource.nav("goto", Math.max(1, Number(pageIndex) + 1));
          },

          gotoAdjacentModified: function (direction) {
            const modifiedPages = this.getModifiedInstances();
            if (!modifiedPages.length) return;
            const currentPage = this.state.activePageIndex || 0;
            let target;
            if (direction > 0) {
              target = modifiedPages.find((item) => item.pageIndex > currentPage) || modifiedPages[0];
            } else {
              const before = modifiedPages.filter((item) => item.pageIndex < currentPage);
              target = before.length ? before[before.length - 1] : modifiedPages[modifiedPages.length - 1];
            }
            if (target) return this.jumpToModifiedPage(target.pageIndex, true);
          },

          updateUI: function () {
            const instance = this.state.instances.find((item) => item.id === this.state.activeInstanceId);
            const active = !!instance;
            const customized = this._hasOverrides(instance);
            const exceptionModeActive = this.getExceptionModeActive();
            const isLabelPreview = App.state.paperType === "label" && App.state.label.mode === "preview";
            const modifiedPages = isLabelPreview ? [] : this.getModifiedInstances();
            const badge = document.getElementById("vdpOverrideBadge");
            const badgeText = document.getElementById("vdpOverrideBadgeText");
            const resetBtn = document.getElementById("vdpResetPageBtn");
            const exceptionBtn = document.getElementById("vdpExceptionModeBtn");
            const exceptionText = document.getElementById("vdpExceptionModeText");
            const applyBtn = document.getElementById("vdpApplyTemplateBtn");
            const selectedReset = document.getElementById("batchResetContentBtn");
            if (badge) {
              if (isLabelPreview) {
                badge.classList.toggle("hidden", !customized);
                badge.classList.toggle("flex", customized);
                badge.disabled = true;
                if (badgeText) badgeText.textContent = "此标签已修改";
                badge.title = "当前标签有单独设置";
                badge.setAttribute("aria-expanded", "false");
              } else {
                const activeId = this.state.activeInstanceId;
                const activeModified = modifiedPages.some((item) => item.instanceId === activeId);
                const others = modifiedPages.filter((item) => item.instanceId !== activeId);
                const show = modifiedPages.length > 0;
                badge.classList.toggle("hidden", !show);
                badge.classList.toggle("flex", show);
                badge.disabled = !show;
                if (badgeText) {
                  if (activeModified) {
                    badgeText.textContent = others.length ? `本页有例外 · 另有${this._formatModifiedPageNumbers(others, 2)}` : "本页有单页例外";
                  } else {
                    badgeText.textContent = `其他页有例外：${this._formatModifiedPageNumbers(modifiedPages, 3)}`;
                  }
                }
                badge.title = activeModified
                  ? `本页有单页例外${others.length ? `，其他有例外的页面：${others.map((item) => `第 ${item.pageNumber} 页`).join("、")}` : ""}；点击查看并定位`
                  : `其他页面有单页例外：${modifiedPages.map((item) => `第 ${item.pageNumber} 页`).join("、")}；点击查看并定位`;
                if (!show) badge.setAttribute("aria-expanded", "false");
              }
            }
            if (isLabelPreview) this.closeOverridePanel();
            else this.renderOverridePanel(modifiedPages);
            if (resetBtn) {
              resetBtn.classList.remove("hidden");
              resetBtn.disabled = !customized;
            }
            if (exceptionBtn) {
              const usable = active && !isLabelPreview;
              exceptionBtn.disabled = !usable;
              exceptionBtn.setAttribute("aria-pressed", exceptionModeActive ? "true" : "false");
              ["bg-amber-500", "text-white", "hover:bg-amber-600", "ring-2", "ring-amber-200"].forEach((cls) => exceptionBtn.classList.toggle(cls, exceptionModeActive));
              ["bg-slate-100", "text-slate-600", "hover:bg-slate-200"].forEach((cls) => exceptionBtn.classList.toggle(cls, !exceptionModeActive));
              if (exceptionText) exceptionText.textContent = exceptionModeActive ? "仅本页例外 · 已开启" : "仅本页例外";
              exceptionBtn.title = !usable
                ? "请先进入可编辑页面"
                : exceptionModeActive
                  ? "当前页后续修改只作为本页例外（序列规则、字段绑定仍更新模板）；点击关闭"
                  : "开启后当前页的后续修改只作为本页例外，不更新模板";
            }
            if (applyBtn) {
              applyBtn.classList.remove("hidden");
              const hasExceptions = active && !isLabelPreview && modifiedPages.length > 0;
              applyBtn.disabled = !hasExceptions;
              applyBtn.title = !active
                ? "请先进入可编辑页面"
                : isLabelPreview
                  ? "请先切换到设计模式修改模板"
                  : !modifiedPages.length
                    ? "所有页面已与模板一致，没有单页例外"
                    : "用当前模板刷新全部页面，并清除所有单页例外";
            }
            if (selectedReset) {
              const obj = App.canvas?.getActiveObject();
              const id = obj?.templateObjectId || obj?.id;
              const hasContent = !!(instance?.overrides?.content?.[id] || obj?.batchInstanceId);
              selectedReset.classList.toggle("hidden", !active || !hasContent);
            }
          },
        },

        draft: {
          storageKey: "paperstudio:draft:v1",
          maxDrafts: 5,
          ready: false,
          timer: null,
          hasPending: false,
          lastSavedAt: null,
          _pendingList: [],
          _suspended: false,
          _chain: null,
          _sessionId: null,
          _pendingVersion: 0,
          _lastError: null,
          _lastErrorToastAt: 0,
          _lastErrorToastText: "",
          _retrying: false,
          _retryPromise: null,

          // 画布 / 纸张 / 数据源变更后调用，防抖合并写入
          schedule: function () {
            if (!this.ready || this._suspended) return;
            this.hasPending = true;
            this._pendingVersion++;
            clearTimeout(this.timer);
            this.timer = setTimeout(() => this.save(), 500);
          },

          // 关闭页面 / 切换后台时立即落盘
          flush: function () {
            if (this.timer) {
              clearTimeout(this.timer);
              this.timer = null;
            }
            if (this.hasPending) this.save();
          },

          // 打开/加载工程期间挂起，避免"仅打开未修改"也生成草稿
          suspend: function () {
            this._suspended = true;
            // 加载/回滚期间不要让此前排队的写入把半成品当成草稿保存。
            if (this.timer) {
              clearTimeout(this.timer);
              this.timer = null;
            }
          },

          beginSession: function (sessionId) {
            this._sessionId = sessionId || Utils.generateUniqueId();
          },

          resume: function () {
            this._suspended = false;
          },

          save: function () {
            if (this.timer) {
              clearTimeout(this.timer);
              this.timer = null;
            }
            this.hasPending = true;
            const version = this._pendingVersion;
            // 串行化写入，避免防抖/立即落盘并发时互相覆盖；调用方可以 await 本次结果
            const task = () => this._saveNow(version);
            this._chain = (this._chain || Promise.resolve()).catch(() => {}).then(task);
            return this._chain;
          },

          _saveNow: async function (version) {
            try {
              const snapshot = App.project.buildSnapshot({
                includeDataSource: true,
                thumbnailMultiplier: 0.25,
              });
              if (!this._sessionId) this.beginSession();
              snapshot.draftSessionId = this._sessionId;
              // 读取失败不能当成“没有旧草稿”，否则会用新列表覆盖浏览器里仍可恢复的草稿。
              const list = await this._loadList();
              list.unshift(snapshot);
              // 末位删除：超过上限时丢弃最旧（末尾）的草稿
              if (list.length > this.maxDrafts) list.splice(this.maxDrafts);
              await idbKeyval.set(this.storageKey, list);
              this.lastSavedAt = Date.now();
              this.lastError = null;
              this._pendingList = list;
              if (version === this._pendingVersion && !this.timer) this.hasPending = false;
              this._setSaveStatus();
              this.renderList();
              return true;
            } catch (e) {
              console.error("自动保存草稿失败", e);
              this.hasPending = true;
              this.lastError = { message: e?.message || String(e || "未知错误"), at: Date.now() };
              this._pendingList = Array.isArray(this._pendingList) ? this._pendingList : [];
              this._notifySaveFailure(this.lastError);
              return false;
            }
          },

          _loadList: async function () {
            const stored = await idbKeyval.get(this.storageKey);
            if (Array.isArray(stored)) {
              return stored.filter((d) => d && d.canvasData && d.canvasData.objects && d.settings);
            }
            // 兼容旧版单草稿格式，自动迁移为数组
            if (stored && stored.canvasData && stored.canvasData.objects && stored.settings) return [stored];
            return [];
          },

          _setSaveStatus: function () {
            const status = document.getElementById("draftSaveStatus");
            if (!status) return;
            const failed = !!this.lastError;
            status.classList.toggle("hidden", !failed);
            status.classList.toggle("flex", failed);
            status.setAttribute("aria-busy", failed && this._retrying ? "true" : "false");
            const text = status.querySelector("span");
            if (text) {
              text.textContent = failed
                ? this._retrying
                  ? "正在重试保存草稿…"
                  : "自动草稿保存失败，当前修改尚未保存"
                : "";
            }
            const retryBtn = document.getElementById("draftRetryBtn");
            if (retryBtn) {
              retryBtn.disabled = !!this._retrying;
              retryBtn.textContent = this._retrying ? "正在重试…" : "重试保存";
            }
            const saveBtn = document.getElementById("draftSaveProjectBtn");
            if (saveBtn) saveBtn.disabled = false;
            const btn = document.getElementById("draftMenuBtn");
            if (btn) btn.title = failed ? "自动草稿未保存；当前修改仍在画布中，可重试保存或导出项目文件" : "未保存的草稿（每次修改自动保存）";
          },

          // 用当前画布状态立即重试草稿写入；失败时保持错误状态与编辑能力。
          retrySave: async function () {
            if (this._retryPromise) return this._retryPromise;
            if (this.timer) {
              clearTimeout(this.timer);
              this.timer = null;
            }
            this.hasPending = true;
            this._retrying = true;
            this._setSaveStatus();
            const task = (async () => {
              try {
                const ok = await this.save();
                if (ok) Utils.toast("草稿已重新保存", "success");
                return ok;
              } finally {
                this._retrying = false;
                this._setSaveStatus();
              }
            })();
            this._retryPromise = task;
            try {
              return await task;
            } finally {
              if (this._retryPromise === task) this._retryPromise = null;
            }
          },

          _notifySaveFailure: function (error) {
            this._setSaveStatus();
            const message = error?.message || "浏览器存储不可用";
            const now = Date.now();
            // 同类错误合并提示，避免每个防抖周期都弹一次；状态条持续显示直到下次保存成功。
            if (message === this._lastErrorToastText && now - this._lastErrorToastAt < 30000) return;
            this._lastErrorToastAt = now;
            this._lastErrorToastText = message;
            Utils.toast("自动保存草稿失败：" + message + "。当前修改仍可继续编辑，请及时点击“保存”导出项目文件。", "error");
          },

          clear: function () {
            this.hasPending = false;
            if (this.timer) {
              clearTimeout(this.timer);
              this.timer = null;
            }
            this.lastSavedAt = null;
            this.lastError = null;
            this._pendingList = [];
            this._sessionId = null;
            this._setSaveStatus();
            this.renderList();
            idbKeyval.del(this.storageKey).catch(() => {});
          },

          // 保存项目时只清理当前编辑会话产生的草稿，保留其他项目的未保存内容。
          clearCurrent: function () {
            const sessionId = this._sessionId;
            if (!sessionId) return Promise.resolve();
            this.hasPending = false;
            if (this.timer) {
              clearTimeout(this.timer);
              this.timer = null;
            }
            this._chain = (this._chain || Promise.resolve())
              .then(async () => {
                const stored = await idbKeyval.get(this.storageKey);
                const list = Array.isArray(stored) ? stored : this._pendingList;
                const kept = list.filter((draft) => draft.draftSessionId !== sessionId);
                if (kept.length === 0) {
                  await idbKeyval.del(this.storageKey);
                } else if (kept.length !== list.length) {
                  await idbKeyval.set(this.storageKey, kept);
                }
                this._pendingList = kept;
                this.lastSavedAt = null;
                this.lastError = null;
                this._setSaveStatus();
                this.renderList();
              })
              .catch((e) => console.error("清理当前草稿失败", e));
            return this._chain;
          },

          // 仅加载并更新入口角标，不再自动弹出；由用户通过头部"草稿箱"主动打开
          checkDraft: async function () {
            try {
              this._pendingList = await this._loadList();
              this._setSaveStatus();
              this.renderList();
            } catch (e) {
              console.error("读取草稿失败", e);
              Utils.toast("读取草稿失败：" + (e?.message || "浏览器存储不可用") + "。当前编辑不受影响。", "error");
            }
          },

          showPanel: function () {
            if (Array.isArray(this._pendingList) && this._pendingList.length) this.renderList();
            this._syncFab();
          },

          closePanel: function () {},

          _syncFab: function () {
            const count = Array.isArray(this._pendingList) ? this._pendingList.length : 0;
            const btnCount = document.getElementById("draftBtnCount");
            if (btnCount) {
              btnCount.textContent = count;
              btnCount.classList.toggle("hidden", count === 0);
            }
            // 兼容旧版悬浮按钮（若 DOM 仍存在）
            const fab = document.getElementById("draftFab");
            if (fab) fab.classList.toggle("hidden", count === 0);
            const badge = document.getElementById("draftFabCount");
            if (badge) badge.textContent = count;
          },

          renderList: function () {
            const container = document.getElementById("draftList");
            if (!container) return;
            container.innerHTML = "";
            const emptyEl = document.getElementById("draftEmpty");
            if (emptyEl) emptyEl.classList.toggle("hidden", this._pendingList.length > 0);
            this._pendingList.forEach((draft, index) => {
              const timeText = draft.timestamp ? new Date(draft.timestamp).toLocaleString() : "未知时间";
              const count = draft.canvasData && draft.canvasData.objects ? draft.canvasData.objects.length : 0;
              const row = document.createElement("div");
              row.className = "flex items-center gap-2 rounded-lg border border-gray-100 bg-white p-2";
              if (draft.thumbnail && String(draft.thumbnail).startsWith("data:image/")) {
                const thumb = document.createElement("img");
                thumb.src = draft.thumbnail;
                thumb.alt = "";
                thumb.className = "h-10 w-10 rounded object-contain border border-gray-200 bg-white shrink-0";
                row.appendChild(thumb);
              }
              const info = document.createElement("div");
              info.className = "flex-1 min-w-0 text-[11px] text-slate-500";
              const time = document.createElement("div");
              time.className = "truncate font-medium text-slate-700";
              time.textContent = timeText;
              const objects = document.createElement("div");
              objects.textContent = `${count} 个对象`;
              info.append(time, objects);
              const restoreBtn = document.createElement("button");
              restoreBtn.className = "shrink-0 px-2 py-1 rounded bg-red-50 text-red-600 hover:bg-red-100 text-xs font-medium";
              restoreBtn.textContent = "恢复";
              restoreBtn.addEventListener("click", () => this.restore(index));
              const removeBtn = document.createElement("button");
              removeBtn.className = "shrink-0 p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition";
              removeBtn.title = "删除此草稿";
              removeBtn.innerHTML = '<i class="ph ph-trash"></i>';
              removeBtn.addEventListener("click", () => this.remove(index));
              row.append(info, restoreBtn, removeBtn);
              container.appendChild(row);
            });
            const hint = document.getElementById("draftLimitHint");
            if (hint) {
              hint.textContent = this._pendingList.length
                ? `共 ${this._pendingList.length} 份，最多保留 ${this.maxDrafts} 份（超出自动删除最旧）`
                : "";
            }
            this._syncFab();
          },

          restore: async function (index) {
            if (App.io.isProjectLoading() || App.io.isOutputBusy()) {
              App.io._notifyBusyOutput();
              return false;
            }
            const draft = this._pendingList?.[index];
            if (!draft || !draft.canvasData || !draft.settings) {
              Utils.toast("草稿恢复失败，当前设计已保留：草稿内容不完整或已损坏", "error");
              return false;
            }
            let draftForLoad = draft;
            let newSessionId = "";
            if (!draft.draftSessionId) {
              newSessionId = Utils.generateUniqueId();
              draftForLoad = { ...draft, draftSessionId: newSessionId };
            }
            App.ui.showLoading("正在恢复草稿...");
            const ok = await App.io.loadProjectData(draftForLoad, {
              markUnsaved: true,
              errorPrefix: "草稿恢复失败，当前设计已保留",
            });
            if (!ok) {
              App.ui.hideLoading();
              return false;
            }
            // 只有恢复成功才把新会话 ID 写回草稿列表，失败时保留原列表和当前工作。
            if (newSessionId) {
              draft.draftSessionId = newSessionId;
              try {
                await idbKeyval.set(this.storageKey, this._pendingList);
              } catch (e) {
                console.warn("草稿已恢复，但保存会话 ID 失败", e);
              }
            }
            this.renderList();
            return true;
          },

          remove: async function (index) {
            if (!this._pendingList || !this._pendingList[index]) return;
            this._pendingList.splice(index, 1);
            await idbKeyval.set(this.storageKey, this._pendingList);
            this.renderList();
            Utils.toast("草稿已删除");
          },

          clearAll: function () {
            if (!window.confirm("确定清空所有未保存草稿吗？")) return;
            this.clear();
            Utils.toast("草稿已清空");
          },
        },

        recent: {
          storageKey: "paperstudio:recent:v1",
          maxItems: 8,
          maxBytes: 8 * 1024 * 1024, // 单个项目超过 8MB 不记录，避免撑大 IndexedDB
          _list: [],

          init: async function () {
            try {
              const stored = await idbKeyval.get(this.storageKey);
              this._list = Array.isArray(stored)
                ? stored.filter((r) => r && typeof r.name === "string" && r.data && (r.data.settings || r.data.canvasData))
                : [];
            } catch (e) {
              console.warn("读取最近项目失败", e);
              this._list = [];
            }
            this.render();
          },

          _persist: async function () {
            try {
              await idbKeyval.set(this.storageKey, this._list);
            } catch (e) {
              console.error("保存最近项目失败", e);
            }
          },

          // 打开/保存工程后调用：同名去重并置顶，超出上限删除最旧
          add: async function (name, data, knownSize = 0) {
            if (!name || !data || (!data.settings && !data.canvasData)) return;
            const label = String(name).replace(/\.paper$/i, "") + ".paper";
            let size = Number(knownSize) || 0;
            if (!size) {
              try {
                size = new TextEncoder().encode(JSON.stringify(data)).length;
              } catch (e) {
                return;
              }
            }
            if (size > this.maxBytes) {
              Utils.toast("项目较大，未加入最近打开", "info");
              return;
            }
            this._list = [{ name: label, timestamp: Date.now(), size, data }, ...this._list.filter((r) => r.name !== label)];
            if (this._list.length > this.maxItems) this._list.length = this.maxItems;
            await this._persist();
            this.render();
          },

          open: async function (index) {
            if (App.io.isProjectLoading() || App.io.isOutputBusy()) {
              App.io._notifyBusyOutput();
              return false;
            }
            const item = this._list[index];
            if (!item) return false;
            // 置顶并更新时间
            this._list = [{ ...item, timestamp: Date.now() }, ...this._list.filter((_, i) => i !== index)];
            await this._persist();
            this.render();
            App.ui.showLoading("正在打开最近项目...");
            const ok = await App.io.loadProjectData(item.data, {
              markUnsaved: true,
              errorPrefix: "最近项目打开失败，当前设计已保留",
            });
            if (!ok) App.ui.hideLoading();
            return ok;
          },

          remove: async function (index) {
            if (!this._list[index]) return;
            this._list.splice(index, 1);
            await this._persist();
            this.render();
          },

          clear: async function () {
            if (!this._list.length) return;
            if (!window.confirm("确定清空最近打开记录吗？")) return;
            this._list = [];
            await this._persist();
            this.render();
            Utils.toast("最近记录已清空");
          },

          render: function () {
            const listEl = document.getElementById("recentList");
            if (!listEl) return;
            listEl.innerHTML = "";
            const emptyEl = document.getElementById("recentEmpty");
            if (emptyEl) emptyEl.classList.toggle("hidden", this._list.length > 0);
            const clearBtn = document.getElementById("recentClearBtn");
            if (clearBtn) clearBtn.classList.toggle("hidden", this._list.length === 0);

            this._list.forEach((item, i) => {
              const row = document.createElement("div");
              row.className = "recent-row";
              row.title = item.name;

              const icon = document.createElement("i");
              icon.className = "ph ph-file-text text-base text-slate-400 shrink-0";

              const info = document.createElement("div");
              info.className = "flex-1 min-w-0";
              const nameEl = document.createElement("div");
              nameEl.className = "truncate text-xs font-medium text-slate-700";
              nameEl.textContent = item.name;
              const timeEl = document.createElement("div");
              timeEl.className = "text-[10px] text-slate-400";
              timeEl.textContent = item.timestamp ? this._timeText(item.timestamp) : "";
              info.append(nameEl, timeEl);

              const openBtn = document.createElement("button");
              openBtn.className = "shrink-0 px-2 py-1 rounded bg-red-50 text-red-600 hover:bg-red-100 text-xs font-medium";
              openBtn.textContent = "打开";
              openBtn.onclick = () => this.open(i);

              const delBtn = document.createElement("button");
              delBtn.className = "shrink-0 p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition";
              delBtn.title = "从最近记录移除";
              delBtn.innerHTML = '<i class="ph ph-x text-xs"></i>';
              delBtn.onclick = (e) => {
                e.stopPropagation();
                this.remove(i);
              };

              row.append(icon, info, openBtn, delBtn);
              listEl.appendChild(row);
            });
          },

          _timeText: function (ts) {
            const diff = Date.now() - ts;
            const min = Math.floor(diff / 60000);
            if (min < 1) return "刚刚";
            if (min < 60) return `${min} 分钟前`;
            const hour = Math.floor(min / 60);
            if (hour < 24) return `${hour} 小时前`;
            const day = Math.floor(hour / 24);
            if (day < 7) return `${day} 天前`;
            return new Date(ts).toLocaleDateString();
          },
        },

        // --- 打印 / 输出历史 ---
        // 打印与导出（PDF / PNG / SVG）完成后记录一条，可重新输出或恢复设计。
        // 注意：浏览器不会告知是否真正出纸，也无法区分“打印”与“取消”，
        // 因此状态只记录到“已发起 / 对话框已关闭（未确认）”。
        printHistory: {
          storageKey: "paperstudio:print-history:v1",
          maxItems: 400,
          retentionDays: 30,
          maxTotalBytes: 20 * 1024 * 1024,
          maxItemBytes: 4 * 1024 * 1024,
          // 内容索引长度上限（每条最多保存多少字符的可搜索文本）
          // 批量/多页输出按页累积，需要留出足够余量，避免后半批内容被截断
          maxTextChars: 4000,
          // 列表按批渲染，避免几百条记录时一次性创建大量 DOM
          pageSize: 60,
          thumbnailMultiplier: 0.2,
          statusFallbackMs: 10 * 60 * 1000,
          kindMeta: {
            print: { label: "打印", icon: "ph-printer", color: "text-red-500" },
            pdf: { label: "导出 PDF", icon: "ph-file-pdf", color: "text-red-500" },
            png: { label: "导出 PNG", icon: "ph-file-png", color: "text-blue-500" },
            svg: { label: "导出 SVG", icon: "ph-file-svg", color: "text-emerald-600" },
          },
          statusText: {
            started: "已发起",
            done: "已完成",
            unknown: "未确认",
            failed: "失败",
            cancelled: "已取消",
          },
          _list: [],
          _chain: null,
          _ready: false,
          // 搜索 / 筛选状态（仅影响展示，不写库）
          _query: "",
          _kindFilter: "all",
          _visibleCount: 60,

          init: async function () {
            await this._load();
            this._ready = true;
            await this._backfillText();
            this.render();
          },

          _load: async function () {
            try {
              const stored = await idbKeyval.get(this.storageKey);
              const list = Array.isArray(stored) ? stored.filter((r) => r && r.kind && r.timestamp) : [];
              // 30 天有效期：启动时先丢弃过期记录
              const cutoff = Date.now() - this.retentionDays * 24 * 60 * 60 * 1000;
              const kept = list.filter((item) => (item.timestamp || 0) >= cutoff);
              // 修复遗留的“进行中”记录（例如打印后直接关闭页面）
              kept.forEach((item) => {
                if (item.status === "started") item.status = "unknown";
              });
              this._list = kept;
              if (kept.length !== list.length) await this._persist();
            } catch (e) {
              console.warn("读取打印历史失败", e);
              this._list = [];
            }
          },

          _persist: async function () {
            try {
              await idbKeyval.set(this.storageKey, this._list);
            } catch (e) {
              console.error("保存打印历史失败", e);
              Utils.toast("打印历史写入失败，存储空间可能不足", "error");
            }
          },

          // 所有写操作串行化，避免连续输出时互相覆盖
          _queue: function (task) {
            this._chain = (this._chain || Promise.resolve()).then(async () => {
              if (!this._ready) {
                await this._load();
                this._ready = true;
              }
              return task();
            });
            return this._chain.catch((e) => console.error("打印历史任务失败", e));
          },

          _hash: function (str) {
            let h = 5381;
            for (let i = 0; i < str.length; i++) {
              h = ((h << 5) + h + str.charCodeAt(i)) | 0;
            }
            return (h >>> 0).toString(36);
          },

          // 与打印/导出实际页数保持一致：标签在设计模式下会先进入预览再批量输出
          _estimatePages: function () {
            if (App.state.paperType === "label" && App.state.label.mode === "design") {
              const cfg = App.paper.getSettings();
              const items = App.dataSource._totalCopiesOf();
              const perPage = Math.max(1, (cfg.labelCols || 1) * (cfg.labelRows || 1));
              return Math.max(1, Math.ceil(items / perPage));
            }
            if (App.state.printCurrentOnly) return 1;
            return Math.max(1, App.dataSource.getOutputPageIndices().length);
          },

          _collectMeta: function () {
            const s = App.paper.getSettings();
            const ds = App.state.dataSource;
            const { w, h } = App.state.currentPaper;
            const total = this._estimatePages();
            return {
              paperType: s.type,
              paperLabel: App.paper.defaults[s.type]?.label || "设计稿",
              paperSize: document.getElementById("paperSize")?.value || "",
              width: w,
              height: h,
              pages: App.state.printCurrentOnly ? 1 : total,
              totalPages: total,
              copies: (() => {
                if (!App.dataSource._virtualEnabled()) return Math.max(1, s.labelQuantity || 1);
                const map = App.dataSource._rebuildVirtualMap();
                const keep = App.dataSource.getPrintRowSet();
                return keep ? map.filter((item) => keep.has(item.rowIndex)).length : map.length;
              })(),
              currentOnly: !!App.state.printCurrentOnly,
              dataSource:
                ds && ds.isActive
                  ? { fileName: ds.fileName || "", sheet: ds.currentSheet || "", rows: Array.isArray(ds.data) ? ds.data.length : 0 }
                  : null,
            };
          },

          // 抽取快照里的可见文字，作为独立于快照的内容检索索引
          // 覆盖：文本框 / 表格单元格 / 条码内容 / 原始内容，以及组内嵌套对象
          _extractText: function (snapshot) {
            let parts = [];
            try {
              parts = this._collectParts(snapshot && snapshot.canvasData && snapshot.canvasData.objects, false);
            } catch (e) {
              console.warn("提取历史内容文本失败", e);
            }
            return this._joinParts(parts);
          },

          // 收集可见文字片段；live=true 表示传入的是画布上的实时对象
          _collectParts: function (objects, live, parts = [], seen = new Set()) {
            (objects || []).forEach((obj) => {
              if (!obj || obj.excludeFromExport) return;
              if (obj.isTable && obj.tableData && Array.isArray(obj.tableData.cells)) {
                obj.tableData.cells.flat().forEach((cell) => this._pushPart(parts, seen, cell && cell.text));
              }
              if (obj.isBarcode && obj.barcodeConfig) this._pushPart(parts, seen, obj.barcodeConfig.text);
              this._pushPart(parts, seen, obj.text);
              this._pushPart(parts, seen, obj.rawContent);
              const children = live ? (typeof obj.getObjects === "function" ? obj.getObjects() : obj._objects) : obj.objects;
              if (children && children.length) this._collectParts(children, live, parts, seen);
            });
            return parts;
          },

          _pushPart: function (parts, seen, value) {
            const str = typeof value === "string" ? value.trim() : "";
            if (!str || seen.has(str)) return;
            seen.add(str);
            parts.push(str);
          },

          // 拼接片段并按上限截断
          _joinParts: function (parts) {
            let joined = parts.join(" ").replace(/\s+/g, " ").trim();
            if (joined.length > this.maxTextChars) joined = `${joined.slice(0, this.maxTextChars)}…`;
            return joined;
          },

          // 分页输出时按页采集内容索引，避免整批内容只索引到输出前停留的那一页
          _capture: null,
          startCapture: function () {
            this._capture = { parts: [], seen: new Set(), frozen: null, frozenDone: false };
          },
          captureCurrentCanvas: async function () {
            if (!this._capture || !App.canvas) return;
            try {
              this._collectParts(App.canvas.getObjects(), true, this._capture.parts, this._capture.seen);
            } catch (e) {
              console.warn("采集页面内容索引失败", e);
            }
            // 每批输出只采集一次冻结快照：有数据行时覆盖整批页面，没有数据行时才冻结第一页
            if (this._capture.frozenDone) return;
            this._capture.frozenDone = true;
            try {
              this._capture.frozen = await this._captureFrozenSnapshot();
            } catch (e) {
              console.warn("冻结打印页内容失败", e);
              this._capture.frozen = null;
            }
          },
          // 历史记录保存“本次输出实际使用的数据行 + 设计/绑定”：恢复与重做都按冻结数据重新渲染，
          // 既能还原多页输出，也不会在恢复时读取外部文件或把变量刷新成新数据。
          // 没有数据源行时（纯动态日期、序号等）退回“冻结第一页取值”的方式。
          _captureFrozenSnapshot: async function () {
            const usesDataRows = !!App.batch.state.templateData || this._hasLiveDynamicContent();
            const frozenData = usesDataRows ? this._collectFrozenData() : null;
            if (frozenData) {
              const designSnapshot = App.project.buildSnapshot({
                includeDataSource: false,
                includeBatch: true,
                skipCapture: true,
                thumbnailMultiplier: this.thumbnailMultiplier,
              });
              designSnapshot.frozenData = frozenData;
              designSnapshot.dataSource = frozenData.imgDirId
                ? {
                    fileName: frozenData.fileName,
                    currentSheet: frozenData.currentSheet,
                    imgDirId: frozenData.imgDirId,
                    identityField: frozenData.identityField,
                    frozen: true,
                  }
                : null;
              designSnapshot.frozenFromHistory = true;
              const size = this._snapshotBytes(designSnapshot);
              if (size > 0 && size <= this.maxItemBytes) return designSnapshot;
              // 数据行体积过大时退回冻结第一页，至少保证记录可重放
            }

            const isLabelPreview = App.state.paperType === "label" && App.state.label.mode === "preview";
            const canvasData = isLabelPreview ? this._frozenLabelCanvasData() : this._frozenCanvasData();
            if (!canvasData || !this._hasDynamicContent(canvasData.objects)) return null;
            await this._embedBlobImages(canvasData);
            (canvasData.objects || []).forEach((obj) => this._freezeObject(obj));
            if (
              canvasData.backgroundImage &&
              typeof canvasData.backgroundImage.src === "string" &&
              canvasData.backgroundImage.src.startsWith("blob:")
            ) {
              canvasData.backgroundImage.src = "";
            }
            const snapshot = App.project.buildSnapshot({
              canvasData,
              includeDataSource: false,
              includeBatch: false,
              skipCapture: true,
              thumbnailMultiplier: this.thumbnailMultiplier,
            });
            snapshot.frozenFromHistory = true;
            return snapshot;
          },
          // 采集本次输出实际使用到的数据行（按画布绑定到的表收集），供历史记录独立重放
          _collectFrozenData: function () {
            const ds = App.state.dataSource;
            if (!ds || !ds.isActive) return null;
            const currentRows = Array.isArray(ds.data) ? ds.data : [];
            if (!currentRows.length) return null;
            const used = {};
            const remember = (name) => {
              if (!name || used[name]) return;
              let rows = null;
              if (App.dataSource._sheetCache && Array.isArray(App.dataSource._sheetCache[name])) {
                rows = App.dataSource._sheetCache[name];
              } else if (name === ds.currentSheet) {
                rows = currentRows;
              } else if (ds.workbook && ds.workbook.Sheets && ds.workbook.Sheets[name]) {
                try {
                  rows = XLSX.utils.sheet_to_json(ds.workbook.Sheets[name], { raw: false, dateNF: "yyyy-mm-dd", defval: "" });
                } catch (e) {
                  rows = null;
                }
              }
              if (rows) used[name] = rows;
            };
            remember(ds.currentSheet);
            const visit = (obj) => {
              if (!obj || typeof obj !== "object") return;
              if (obj.dataBinding && obj.dataBinding.type === "variable" && obj.dataBinding.sheet) remember(obj.dataBinding.sheet);
              if (obj.isTable && obj.tableData && Array.isArray(obj.tableData.cells)) {
                obj.tableData.cells.forEach((row) =>
                  (row || []).forEach((cell) => {
                    if (cell && cell.dataBinding && cell.dataBinding.sheet) remember(cell.dataBinding.sheet);
                  }),
                );
              }
              (obj._objects || obj.objects || []).forEach(visit);
            };
            App.canvas.getObjects().forEach(visit);
            const sheets = {};
            Object.keys(used).forEach((name) => {
              try {
                sheets[name] = JSON.parse(JSON.stringify(used[name]));
              } catch (e) {
                sheets[name] = used[name];
              }
            });
            if (!sheets[ds.currentSheet]) {
              try {
                sheets[ds.currentSheet] = JSON.parse(JSON.stringify(currentRows));
              } catch (e) {
                sheets[ds.currentSheet] = currentRows;
              }
            }
            const rows = sheets[ds.currentSheet] || currentRows;
            return {
              fileName: ds.fileName || "",
              currentSheet: ds.currentSheet || "",
              sheetNames: Array.isArray(ds.sheetNames) && ds.sheetNames.length ? ds.sheetNames.slice() : [ds.currentSheet].filter(Boolean),
              headers: Array.isArray(ds.headers) && ds.headers.length ? ds.headers.slice() : Object.keys(rows[0] || {}),
              sheets,
              copyField: ds.copyField || "",
              printRows: Array.isArray(ds.printRows) && ds.printRows.length ? ds.printRows.slice() : null,
              identityField: ds.identityField || "",
              imgDirId: ds.imgDirId || "",
            };
          },
          // 画布上是否存在需要按数据行刷新的对象（实时对象）
          _hasLiveDynamicContent: function () {
            const check = (obj) => {
              if (!obj) return false;
              if (obj.dataBinding || obj.isDynamicDate || obj.isDynamicPageNum || obj.isSerialNumber) return true;
              if (obj.isTable && obj.tableData && Array.isArray(obj.tableData.cells)) {
                if (obj.tableData.cells.some((row) => (row || []).some((cell) => cell && cell.dataBinding))) return true;
              }
              const children = typeof obj.getObjects === "function" ? obj.getObjects() : obj._objects || obj.objects;
              return (children || []).some(check);
            };
            return App.canvas.getObjects().some(check);
          },
          _snapshotBytes: function (value) {
            try {
              return new TextEncoder().encode(JSON.stringify(value)).length;
            } catch (e) {
              return 0;
            }
          },
          _frozenCanvasData: function () {
            const json = App.canvas.toJSON(CUSTOM_PROPS);
            json.objects = (json.objects || []).filter((obj) => !obj.isGrid);
            return json;
          },
          // 标签预览的输出页是整张标签纸；历史记录改为保留单个标签的设计，
          // 并按模板对象 id 取回第 1 页的实际取值写回设计稿。
          _frozenLabelCanvasData: function () {
            const design = App.state.label.designContent;
            if (!design) return null;
            let json;
            try {
              json = typeof design === "string" ? JSON.parse(design) : JSON.parse(JSON.stringify(design));
            } catch (e) {
              return null;
            }
            const liveById = new Map();
            App.canvas.getObjects().forEach((obj) => {
              if (obj.isGrid) return;
              const id = obj.templateObjectId || obj.id;
              if (id && !liveById.has(id)) liveById.set(id, obj);
            });
            (json.objects || []).forEach((obj) => {
              const live = liveById.get(obj.id);
              if (!live) return;
              if (live.rawContent !== undefined && live.rawContent !== null) obj.rawContent = live.rawContent;
              if (typeof live.text === "string") obj.text = live.text;
              if (obj.isBarcode && obj.barcodeConfig && live.barcodeConfig) obj.barcodeConfig.text = live.barcodeConfig.text;
              if (obj.isTable && obj.tableData && live.tableData && Array.isArray(obj.tableData.cells) && Array.isArray(live.tableData.cells)) {
                obj.tableData.cells.forEach((row, rowIndex) => {
                  (row || []).forEach((cell, colIndex) => {
                    const liveCell = live.tableData.cells[rowIndex] && live.tableData.cells[rowIndex][colIndex];
                    if (cell && liveCell && liveCell.text !== undefined) cell.text = liveCell.text;
                  });
                });
              }
              if (obj.type === "image" && typeof live.src === "string" && live.src) obj.src = live.src;
            });
            return json;
          },
          _hasDynamicContent: function (objects) {
            const hasDynamic = (obj) => {
              if (!obj || typeof obj !== "object") return false;
              if (obj.dataBinding || obj.isDynamicDate || obj.isDynamicPageNum || obj.isSerialNumber) return true;
              if (obj.isTable && obj.tableData && Array.isArray(obj.tableData.cells)) {
                if (obj.tableData.cells.some((row) => (row || []).some((cell) => cell && cell.dataBinding))) return true;
              }
              return (obj.objects || []).some(hasDynamic);
            };
            return (objects || []).some(hasDynamic);
          },
          // 冻结单个对象的数据绑定：保留输出时的取值，移除此后会再次刷新的配置
          _freezeObject: function (obj) {
            if (!obj || typeof obj !== "object") return;
            if (obj.type === "image" && typeof obj.src === "string" && obj.src.startsWith("blob:")) obj.src = "";
            if (obj.dataBinding) {
              if (obj.rawContent === undefined || obj.rawContent === null) {
                if (typeof obj.text === "string") obj.rawContent = obj.text;
              }
              delete obj.dataBinding;
            }
            if (obj.isDynamicDate) {
              delete obj.isDynamicDate;
              delete obj.dateConfig;
            }
            if (obj.isDynamicPageNum) {
              delete obj.isDynamicPageNum;
              delete obj.pageConfig;
            }
            if (obj.isSerialNumber) {
              delete obj.isSerialNumber;
              delete obj.serialConfig;
            }
            if (obj.isTable && obj.tableData && Array.isArray(obj.tableData.cells)) {
              obj.tableData.cells.forEach((row) => {
                (row || []).forEach((cell) => {
                  if (!cell || !cell.dataBinding) return;
                  if (cell.text === undefined && cell.rawContent !== undefined) cell.text = cell.rawContent;
                  delete cell.dataBinding;
                });
              });
            }
            (obj.objects || []).forEach((child) => this._freezeObject(child));
          },
          // 绑定图片的地址是本次会话的 blob URL，转成 data URL 才能脱离数据源独立重放
          _embedBlobImages: async function (canvasData) {
            const tasks = [];
            const walk = (obj) => {
              if (!obj || typeof obj !== "object") return;
              if (obj.type === "image" && typeof obj.src === "string" && obj.src.startsWith("blob:")) {
                const target = obj;
                tasks.push(
                  this._blobToDataUrl(target.src).then((url) => {
                    if (url) target.src = url;
                  }),
                );
              }
              (obj.objects || []).forEach(walk);
            };
            (canvasData.objects || []).forEach(walk);
            if (!tasks.length) return;
            await Promise.all(tasks);
          },
          _blobToDataUrl: async function (url) {
            try {
              const response = await fetch(url);
              const blob = await response.blob();
              if (!blob || !blob.size) return "";
              return await new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
                reader.onerror = () => resolve("");
                reader.readAsDataURL(blob);
              });
            } catch (e) {
              return "";
            }
          },
          // 采集结束：把整批内容与冻结页面写回该条记录；id 为空（失败或异常）时只清理缓冲
          endCapture: async function (id) {
            const capture = this._capture;
            this._capture = null;
            const text = capture ? this._joinParts(capture.parts) : "";
            const frozen = capture ? capture.frozen : null;
            if (!id || (!text && !frozen)) return;
            await this._queue(async () => {
              const item = this._list.find((r) => r.id === id);
              if (!item || item.status === "failed") return;
              let changed = false;
              if (text && item.text !== text) {
                item.text = text;
                changed = true;
              }
              if (frozen) {
                let size = 0;
                try {
                  size = new TextEncoder().encode(JSON.stringify(frozen)).length;
                } catch (e) {
                  size = 0;
                }
                const thumbnail = typeof frozen.thumbnail === "string" ? frozen.thumbnail : "";
                if (thumbnail) item.thumbnail = thumbnail;
                if (size > 0 && size <= this.maxItemBytes) {
                  item.data = frozen;
                  item.size = size;
                  item.stripped = false;
                  item.oversize = false;
                } else if (size > this.maxItemBytes) {
                  // 冻结快照过大时仍保留缩略图与内容索引，只是不能再重放
                  item.data = null;
                  item.size = 0;
                  item.oversize = true;
                }
                item.frozen = true;
                changed = true;
              }
              if (!changed) return;
              this._trim();
              await this._persist();
              this.render();
            });
          },

          // 命中片段：以首个真正出现在内容里的关键词定位，并标出窗口内所有命中
          _buildSnippet: function (content, terms) {
            const lower = content.toLowerCase();
            let anchor = -1;
            terms.forEach((term) => {
              if (anchor >= 0) return;
              const idx = lower.indexOf(term.toLowerCase());
              if (idx >= 0) anchor = idx;
            });
            if (anchor < 0) return null;

            const start = Math.max(0, anchor - 10);
            const end = Math.min(content.length, start + 60);
            const windowText = content.slice(start, end);
            const lowerWindow = windowText.toLowerCase();
            const hits = [];
            terms.forEach((term) => {
              const needle = term.toLowerCase();
              if (!needle) return;
              let idx = lowerWindow.indexOf(needle);
              while (idx >= 0) {
                hits.push({ index: idx, length: term.length });
                idx = lowerWindow.indexOf(needle, idx + needle.length);
              }
            });
            hits.sort((a, b) => a.index - b.index || b.length - a.length);

            const marks = [];
            let lastEnd = 0;
            hits.forEach((hit) => {
              if (hit.index < lastEnd) return;
              marks.push(hit);
              lastEnd = hit.index + hit.length;
            });

            const nodes = [];
            if (start > 0) nodes.push(document.createTextNode("…"));
            let cursor = 0;
            marks.forEach((mark) => {
              if (mark.index > cursor) nodes.push(document.createTextNode(windowText.slice(cursor, mark.index)));
              const el = document.createElement("mark");
              el.className = "bg-yellow-200 text-red-700 rounded-sm px-0.5";
              el.textContent = windowText.slice(mark.index, mark.index + mark.length);
              nodes.push(el);
              cursor = mark.index + mark.length;
            });
            if (cursor < windowText.length) nodes.push(document.createTextNode(windowText.slice(cursor)));
            if (end < content.length) nodes.push(document.createTextNode("…"));
            return nodes;
          },

          // 内容文本：老记录没有索引字段时按需补算并缓存到内存
          _contentText: function (item) {
            if (typeof item.text === "string") return item.text;
            if (!item.data) return "";
            item.text = this._extractText(item.data);
            return item.text;
          },

          // 升级后为缺少内容索引的老记录补齐（快照已被剥离的无法补）
          _backfillText: async function () {
            let changed = false;
            this._list.forEach((item) => {
              if (typeof item.text === "string" || !item.data) return;
              item.text = this._extractText(item.data);
              changed = true;
            });
            if (!changed) return;
            await this._queue(async () => {
              await this._persist();
            });
          },

          _buildEntry: function (kind, extra = {}, withData = true) {
            const meta = { ...this._collectMeta(), ...extra };
            const entry = {
              id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
              kind: this.kindMeta[kind] ? kind : "print",
              timestamp: Date.now(),
              status: meta.status || "done",
              error: String(meta.error || ""),
              count: 1,
              thumbnail: "",
              hash: "",
              size: 0,
              text: "",
              data: null,
            };
            delete meta.status;
            delete meta.error;
            entry.meta = meta;
            if (!withData) return entry;

            try {
              const snapshot = App.project.buildSnapshot({
                includeDataSource: true,
                thumbnailMultiplier: this.thumbnailMultiplier,
              });
              entry.thumbnail = typeof snapshot.thumbnail === "string" ? snapshot.thumbnail : "";
              // 内容索引独立于快照保存，快照被清理后仍能搜索到打印内容
              entry.text = this._extractText(snapshot);
              entry.hash = this._hash(
                `${entry.kind}|${JSON.stringify(snapshot.canvasData)}|${JSON.stringify(snapshot.settings)}|${snapshot.paperSize}`,
              );
              const size = new TextEncoder().encode(JSON.stringify(snapshot)).length;
              if (size <= this.maxItemBytes) {
                entry.size = size;
                entry.data = snapshot;
              } else {
                // 快照过大：只保留元信息与缩略图，无法重新输出
                entry.oversize = true;
              }
            } catch (e) {
              console.warn("生成打印历史快照失败", e);
            }
            return entry;
          },

          // 内容索引占用的字节数（与快照一起计入预算）
          _textBytes: function (text) {
            return typeof text === "string" && text ? new TextEncoder().encode(text).length : 0;
          },

          // 清理顺序：先丢过期记录（30 天），再按条数截断，
          // 最后若总体积超限，从最旧开始剥离完整快照（仍保留元信息，可搜索/统计/导出）
          _trim: function () {
            const cutoff = Date.now() - this.retentionDays * 24 * 60 * 60 * 1000;
            for (let i = this._list.length - 1; i >= 0; i--) {
              if ((this._list[i].timestamp || 0) < cutoff) this._list.splice(i, 1);
            }
            if (this._list.length > this.maxItems) this._list.length = this.maxItems;
            // 快照体积与内容索引体积一起计入预算，避免索引悄悄挤爆存储
            let total = this._list.reduce((sum, item) => sum + (item.size || 0) + this._textBytes(item.text), 0);
            for (let i = this._list.length - 1; i >= 0 && total > this.maxTotalBytes; i--) {
              const item = this._list[i];
              if (!item.data) continue;
              total -= item.size || 0;
              item.data = null;
              item.size = 0;
              item.stripped = true;
            }
          },

          // 合并条件：与最新一条内容相同、同类型、且快照仍可用
          _mergeTarget: function (kind, built) {
            const newest = this._list[0];
            if (!newest) return null;
            if (newest.kind !== kind) return null;
            if (newest.status === "failed") return null;
            if (newest.stripped || !newest.data || !built.hash) return null;
            return newest.hash === built.hash ? newest : null;
          },

          _applyMerge: function (target, built, status) {
            target.timestamp = built.timestamp;
            target.status = status;
            target.count = (target.count || 1) + 1;
            target.meta = built.meta;
            if (built.thumbnail) target.thumbnail = built.thumbnail;
            if (status !== "failed") target.error = "";
          },

          // 输出前登记一条进行中的记录（打印对话框可能长时间不关闭）
          begin: async function (kind, meta = {}) {
            let entry = null;
            await this._queue(async () => {
              const built = this._buildEntry(kind, { ...meta, status: "started" }, true);
              const target = this._mergeTarget(built.kind, built);
              if (target) {
                this._applyMerge(target, built, "started");
                entry = target;
              } else {
                this._list.unshift(built);
                entry = built;
              }
              this._trim();
              await this._persist();
              this.render();
            });
            return entry;
          },

          // 更新状态；已结束的记录不再被覆盖（failed 例外，用于补记错误）
          settle: async function (id, status, extra = {}) {
            if (!id) return;
            await this._queue(async () => {
              const item = this._list.find((r) => r.id === id);
              if (!item) return;
              if (item.status !== "started" && status !== "failed") return;
              item.status = status;
              if (extra.error) item.error = String(extra.error);
              if (extra.pages) item.meta.pages = extra.pages;
              await this._persist();
              this.render();
            });
          },

          // 一步登记已完成的记录（导出 PDF / PNG / SVG，或直接登记失败）
          log: async function (kind, meta = {}) {
            let entry = null;
            await this._queue(async () => {
              const built = this._buildEntry(kind, meta, meta.status !== "failed");
              const target = this._mergeTarget(built.kind, built);
              if (target) {
                this._applyMerge(target, built, built.status);
                entry = target;
              } else {
                this._list.unshift(built);
                entry = built;
              }
              this._trim();
              await this._persist();
              this.render();
            });
            return entry;
          },

          // 打印对话框关闭（打印或取消都会触发），无法区分是否真正出纸
          attachPrintLifecycle: function (frame, entry) {
            if (!entry || !frame || !frame.contentWindow) return;
            let settled = false;
            const finish = (status) => {
              if (settled) return;
              settled = true;
              this.settle(entry.id, status);
            };
            try {
              frame.contentWindow.addEventListener("afterprint", () => finish("done"), { once: true });
            } catch (e) {
              console.warn("无法监听打印完成事件", e);
            }
            // 兜底：部分浏览器（如 Safari）不触发 afterprint，避免长期停留在“已发起”
            setTimeout(() => finish("unknown"), this.statusFallbackMs);
          },

          getStats: function () {
            const since = Date.now() - this.retentionDays * 24 * 60 * 60 * 1000;
            return this._list.reduce(
              (acc, item) => {
                if (item.timestamp >= since) {
                  const times = item.count || 1;
                  acc.count += times;
                  acc.pages += (item.meta && item.meta.pages ? item.meta.pages : 0) * times;
                }
                return acc;
              },
              { count: 0, pages: 0 },
            );
          },

          _timeText: function (ts) {
            const diff = Date.now() - ts;
            const min = Math.floor(diff / 60000);
            if (min < 1) return "刚刚";
            if (min < 60) return `${min} 分钟前`;
            const hour = Math.floor(min / 60);
            if (hour < 24) return `${hour} 小时前`;
            const day = Math.floor(hour / 24);
            if (day < 7) return `${day} 天前`;
            return new Date(ts).toLocaleString();
          },

          // 把一条记录的可读字段拼成检索字符串（支持纸张、尺寸、数据源、类型、状态、时间等）
          _searchBlob: function (item) {
            const m = item.meta || {};
            const kindInfo = this.kindMeta[item.kind] || this.kindMeta.print;
            return [
              kindInfo.label,
              item.kind,
              this.statusText[item.status] || "",
              m.paperLabel,
              m.paperType,
              m.paperSize,
              `${m.width || 0}x${m.height || 0}`,
              `${m.width || 0}×${m.height || 0}`,
              `${m.pages || 0} 页`,
              m.dataSource ? `${m.dataSource.fileName} ${m.dataSource.sheet || ""}` : "",
              item.error || "",
              new Date(item.timestamp).toLocaleString(),
              this._timeText(item.timestamp),
              this._contentText(item),
            ]
              .join(" ")
              .toLowerCase();
          },

          // 返回 [{ item, index }]，index 始终是真实列表下标，保证重做/恢复/删除定位正确
          _filtered: function () {
            const terms = this._query.trim().toLowerCase().split(/\s+/).filter(Boolean);
            const result = [];
            this._list.forEach((item, index) => {
              if (this._kindFilter !== "all" && item.kind !== this._kindFilter) return;
              if (terms.length) {
                const blob = this._searchBlob(item);
                if (!terms.every((t) => blob.includes(t))) return;
              }
              result.push({ item, index });
            });
            return result;
          },

          setQuery: function (value) {
            const next = String(value || "");
            if (next === this._query) return;
            this._query = next;
            this._visibleCount = this.pageSize;
            this.render();
          },

          setKind: function (kind) {
            const next = kind === "all" || this.kindMeta[kind] ? kind : "all";
            if (next === this._kindFilter) return;
            this._kindFilter = next;
            this._visibleCount = this.pageSize;
            this.render();
          },

          clearFilters: function () {
            this._query = "";
            this._kindFilter = "all";
            this._visibleCount = this.pageSize;
            const input = document.getElementById("printHistorySearch");
            if (input) input.value = "";
            this.render();
          },

          showMore: function () {
            this._visibleCount += this.pageSize;
            this.render();
          },

          _createRow: function (item, index) {
            const kindInfo = this.kindMeta[item.kind] || this.kindMeta.print;
            const m = item.meta || {};

            const row = document.createElement("div");
            row.className = "flex items-start gap-2 rounded-lg border border-gray-100 bg-white p-2";

            const thumb = document.createElement("div");
            thumb.className = "h-10 w-10 shrink-0 rounded border border-gray-200 bg-white flex items-center justify-center overflow-hidden";
            if (item.thumbnail && String(item.thumbnail).startsWith("data:image/")) {
              const img = document.createElement("img");
              img.src = item.thumbnail;
              img.alt = "";
              img.className = "h-full w-full object-contain";
              thumb.appendChild(img);
            } else {
              const icon = document.createElement("i");
              icon.className = `ph ${kindInfo.icon} text-lg ${kindInfo.color}`;
              thumb.appendChild(icon);
            }

            const info = document.createElement("div");
            info.className = "flex-1 min-w-0 text-[11px] text-slate-500";

            const title = document.createElement("div");
            title.className = "flex items-center gap-1 text-slate-700 font-medium";
            const badge = document.createElement("i");
            badge.className = `ph ${kindInfo.icon} text-sm shrink-0 ${kindInfo.color}`;
            const titleText = document.createElement("span");
            titleText.className = "truncate";
            titleText.textContent = `${kindInfo.label} · ${m.paperLabel || "设计稿"}${m.paperSize ? " " + m.paperSize : ""}`;
            title.append(badge, titleText);

            const detail = document.createElement("div");
            detail.className = "truncate";
            const parts = [
              this._timeText(item.timestamp),
              `${m.width || 0}×${m.height || 0}mm`,
              `${m.pages || 0} 页${(m.copies || 1) > 1 ? ` × ${m.copies} 份` : ""}`,
            ];
            if ((item.count || 1) > 1) parts.push(`重复 ${item.count} 次`);
            const statusText = this.statusText[item.status] || "";
            if (statusText && item.status !== "done") parts.push(statusText);
            detail.textContent = parts.join(" · ");

            info.append(title, detail);

            if (m.dataSource && m.dataSource.fileName) {
              const dsLine = document.createElement("div");
              dsLine.className = "truncate text-[10px] text-slate-400";
              dsLine.textContent = `数据源：${m.dataSource.fileName}${m.dataSource.sheet ? " / " + m.dataSource.sheet : ""}（${m.dataSource.rows} 条）`;
              info.appendChild(dsLine);
            }
            if (item.frozen) {
              const frozenLine = document.createElement("div");
              frozenLine.className = "truncate text-[10px] text-emerald-600";
              frozenLine.textContent =
                item.data && item.data.frozenData
                  ? "本次输出的数据行已冻结：恢复 / 重做不再读取外部文件"
                  : "变量内容已冻结：按输出时的取值保存，不再随数据源刷新";
              info.appendChild(frozenLine);
            }
            if (item.error) {
              const errLine = document.createElement("div");
              errLine.className = "truncate text-[10px] text-red-500";
              errLine.textContent = item.error;
              info.appendChild(errLine);
            }

            // 命中内容时展示上下文片段，片段内所有命中的关键词都会高亮
            const terms = this._query.trim().split(/\s+/).filter(Boolean);
            const content = this._contentText(item);
            const snippet = terms.length && content ? this._buildSnippet(content, terms) : null;
            if (snippet) {
              const line = document.createElement("div");
              line.className = "mt-0.5 px-1 py-0.5 rounded bg-amber-50 border border-amber-100 text-[10px] text-slate-600 leading-snug";
              line.append(...snippet);
              info.appendChild(line);
            }

            const actions = document.createElement("div");
            actions.className = "flex items-center gap-0.5 shrink-0";

            const replayBtn = document.createElement("button");
            replayBtn.className =
              "px-1.5 py-1 rounded text-[11px] font-medium " +
              (item.data ? "text-red-600 bg-red-50 hover:bg-red-100" : "text-slate-300 cursor-not-allowed");
            const frozenRecord = !!item.frozen || !!(item.data && item.data.frozenFromHistory);
            replayBtn.textContent = "重做";
            replayBtn.title = item.data
              ? frozenRecord
                ? `按记录中冻结的实际输出内容${kindInfo.label}（不再刷新数据源）`
                : `恢复该设计并${kindInfo.label}`
              : "该记录的快照已被清理，无法重新输出";
            replayBtn.disabled = !item.data;
            replayBtn.onclick = () => this.replay(index);

            const restoreBtn = document.createElement("button");
            restoreBtn.className = "p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-gray-100 transition disabled:opacity-40 disabled:cursor-not-allowed";
            restoreBtn.title = item.data
              ? frozenRecord
                ? "恢复记录中冻结的实际输出内容到画布（不输出、不刷新数据源）"
                : "恢复该设计到画布（不输出）"
              : "该记录的快照已被清理，无法恢复";
            restoreBtn.innerHTML = '<i class="ph ph-arrow-counter-clockwise text-xs"></i>';
            restoreBtn.disabled = !item.data;
            restoreBtn.onclick = () => this.restore(index);

            const delBtn = document.createElement("button");
            delBtn.className = "p-1 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 transition";
            delBtn.title = "删除此记录";
            delBtn.innerHTML = '<i class="ph ph-x text-xs"></i>';
            delBtn.onclick = () => this.remove(index);

            actions.append(replayBtn, restoreBtn, delBtn);
            row.append(thumb, info, actions);
            return row;
          },

          render: function () {
            const container = document.getElementById("printHistoryList");
            if (!container) return;
            container.innerHTML = "";

            const matches = this._filtered();
            const filtering = !!this._query.trim() || this._kindFilter !== "all";
            const hasItems = this._list.length > 0;
            const hasMatches = matches.length > 0;

            // 类型筛选按钮高亮
            document.querySelectorAll("#printHistoryKindFilter [data-kind]").forEach((btn) => {
              const active = btn.dataset.kind === this._kindFilter;
              btn.classList.toggle("bg-red-50", active);
              btn.classList.toggle("text-red-600", active);
              btn.classList.toggle("font-semibold", active);
              btn.classList.toggle("text-slate-500", !active);
            });

            const clearBtn = document.getElementById("printHistorySearchClear");
            if (clearBtn) clearBtn.classList.toggle("hidden", !this._query);

            const searchBar = document.getElementById("printHistorySearchBar");
            if (searchBar) searchBar.classList.toggle("hidden", !hasItems);

            const emptyEl = document.getElementById("printHistoryEmpty");
            if (emptyEl) {
              emptyEl.classList.toggle("hidden", hasMatches);
              if (!hasMatches) {
                emptyEl.innerHTML = hasItems
                  ? '没有匹配的记录<br /><button onclick="App.printHistory.clearFilters()" class="mt-1 text-red-600 hover:underline">清除筛选</button>'
                  : "暂无记录<br />打印或导出后会自动记录";
              }
            }

            const statsEl = document.getElementById("printHistoryStats");
            if (statsEl) {
              const stats = this.getStats();
              statsEl.textContent = `近 ${this.retentionDays} 天：${stats.count} 次输出 · ${stats.pages} 页`;
              statsEl.classList.toggle("hidden", !hasItems);
            }

            const hint = document.getElementById("printHistoryLimitHint");
            if (hint) {
              hint.textContent = !hasItems ? "" : filtering ? `匹配 ${matches.length}/${this._list.length} 条` : `${this._list.length}/${this.maxItems} 条`;
            }

            ["printHistoryExportBtn", "printHistoryClearBtn"].forEach((id) => {
              const el = document.getElementById(id);
              if (el) el.classList.toggle("hidden", !hasItems);
            });

            const shown = matches.slice(0, this._visibleCount);
            shown.forEach(({ item, index }) => container.appendChild(this._createRow(item, index)));

            if (matches.length > shown.length) {
              const more = document.createElement("button");
              more.className = "w-full mt-1 py-1 rounded text-[11px] text-slate-500 hover:text-red-600 hover:bg-gray-100 font-medium transition";
              more.textContent = `加载更多（剩余 ${matches.length - shown.length} 条）`;
              more.onclick = () => this.showMore();
              container.appendChild(more);
            }
          },

          canReplay: function (item) {
            if (!item) return false;
            if (item.data) return true;
            Utils.toast(item.oversize ? "该记录快照过大未保存，无法重新输出" : "该记录的快照已被容量清理，无法重新输出", "info");
            return false;
          },

          replay: async function (index) {
            if (App.io.isProjectLoading() || App.io.isOutputBusy()) {
              App.io._notifyBusyOutput();
              return false;
            }
            const item = this._list[index];
            if (!this.canReplay(item)) return false;
            const kindInfo = this.kindMeta[item.kind] || this.kindMeta.print;
            const ok = window.confirm(
              `将用该记录的设计覆盖当前画布，然后${kindInfo.label}。当前未保存的修改会丢失（草稿箱仍保留自动保存）。是否继续？`,
            );
            if (!ok) return;
            App.ui.showLoading("正在准备重新输出...");
            const restored = await App.io.loadProjectData(item.data, {
              markUnsaved: true,
              errorPrefix: "历史记录恢复失败，当前设计已保留",
            });
            if (!restored) return;
            if (item.kind === "print") await App.io.print();
            else if (item.kind === "pdf") await App.io.exportPDF();
            else if (item.kind === "png") await App.io.exportPNG();
            else if (item.kind === "svg") await App.io.exportSVG();
          },

          restore: async function (index) {
            if (App.io.isProjectLoading() || App.io.isOutputBusy()) {
              App.io._notifyBusyOutput();
              return false;
            }
            const item = this._list[index];
            if (!this.canReplay(item)) return false;
            if (!window.confirm("将用该记录的设计覆盖当前画布，是否继续？")) return false;
            App.ui.showLoading("正在恢复历史设计...");
            const ok = await App.io.loadProjectData(item.data, {
              markUnsaved: true,
              errorPrefix: "历史记录恢复失败，当前设计已保留",
            });
            if (!ok) App.ui.hideLoading();
            return ok;
          },

          remove: async function (index) {
            if (!this._list[index]) return;
            this._list.splice(index, 1);
            await this._queue(async () => {
              await this._persist();
              this.render();
            });
          },

          clearAll: async function () {
            if (!this._list.length) return;
            if (!window.confirm("确定清空全部打印历史吗？")) return;
            this._list = [];
            await this._queue(async () => {
              await this._persist();
              this.render();
            });
            Utils.toast("打印历史已清空");
          },

          // 导出当前视图：有搜索/筛选时只导出匹配的记录
          exportCSV: function () {
            const list = this._filtered().map((row) => row.item);
            if (!list.length) {
              Utils.toast("暂无可导出的历史记录", "info");
              return;
            }
            const header = [
              "时间",
              "类型",
              "状态",
              "纸张类型",
              "纸张尺寸",
              "实际尺寸",
              "页数",
              "份数",
              "重复次数",
              "仅当前页",
              "数据源文件",
              "工作表",
              "数据行数",
              "错误",
            ];
            const rows = list.map((item) => {
              const kindInfo = this.kindMeta[item.kind] || this.kindMeta.print;
              const m = item.meta || {};
              return [
                new Date(item.timestamp).toLocaleString(),
                kindInfo.label,
                this.statusText[item.status] || item.status,
                m.paperLabel || "",
                m.paperSize || "",
                `${m.width || 0}×${m.height || 0}mm`,
                m.pages || 0,
                m.copies || 1,
                item.count || 1,
                m.currentOnly ? "是" : "否",
                m.dataSource ? m.dataSource.fileName : "",
                m.dataSource ? m.dataSource.sheet : "",
                m.dataSource ? m.dataSource.rows : "",
                item.error || "",
              ];
            });
            const csv = [header, ...rows]
              .map((cells) => cells.map((cell) => `"${String(cell === undefined || cell === null ? "" : cell).replace(/"/g, '""')}"`).join(","))
              .join("\r\n");
            App.io._downloadBlob(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }), `打印历史_${Date.now()}.csv`);
            Utils.toast(`打印历史已导出（${rows.length} 条）`);
          },
        },

        localData: {
          DATA_PREFIX: "paperstudio:local-data:v1:",
          META_PREFIX: "paperstudio:local-meta:v1:",
          PAGE_SIZE: 100,
          _ui: null,
          _bound: false,
          _saving: false,
          _savingAsLocal: false,
          _state: null,

          _getUI: function () {
            if (this._ui) return this._ui;
            this._ui = {
              dialog: document.getElementById("localDataModal"),
              listView: document.getElementById("localDataListView"),
              list: document.getElementById("localDataList"),
              editView: document.getElementById("localDataEditView"),
              nameInput: document.getElementById("localDatasetName"),
              dirtyLabel: document.getElementById("localDataDirty"),
              gridSection: document.getElementById("localGridSection"),
              tabs: document.getElementById("localTableTabs"),
              gridWrap: document.getElementById("localGridWrap"),
              pageInfo: document.getElementById("localPageInfo"),
              prevPage: document.getElementById("localPrevPage"),
              nextPage: document.getElementById("localNextPage"),
              textPanel: document.getElementById("localTextImportPanel"),
              textInput: document.getElementById("localTextImportInput"),
            };
            return this._ui;
          },

          _ensureBound: function () {
            if (this._bound) return;
            const ui = this._getUI();
            if (!ui.dialog) return;
            this._bound = true;
            ui.dialog.addEventListener("cancel", (e) => {
              e.preventDefault();
              this.requestClose();
            });
            ui.dialog.addEventListener("click", (e) => {
              if (e.target === ui.dialog) this.requestClose();
            });
            ui.nameInput.addEventListener("input", () => {
              if (!this._state || !this._state.draft) return;
              this._state.draft.name = ui.nameInput.value;
              this._markDirty(false);
            });
            ui.tabs.addEventListener("click", (e) => {
              const btn = e.target.closest("[data-table-index]");
              if (!btn || !this._state || !this._state.draft) return;
              this._state.tableIndex = parseInt(btn.dataset.tableIndex, 10) || 0;
              this._state.page = 0;
              this._hideTextImport();
              this._renderEditor();
            });
            ui.list.addEventListener("click", (e) => {
              const btn = e.target.closest("[data-action]");
              if (!btn) return;
              this._onListAction(btn.dataset.action, btn.dataset.id);
            });
            ui.gridWrap.addEventListener("input", (e) => {
              const input = e.target.closest("[data-cell-row]");
              if (!input || !this._state || !this._state.draft) return;
              const t = this._currentTable();
              const r = parseInt(input.dataset.cellRow, 10);
              const c = parseInt(input.dataset.col, 10);
              if (!t || !t.rows[r] || !t.fields[c]) return;
              t.rows[r][t.fields[c]] = input.value;
              this._markDirty(false);
            });
            ui.gridWrap.addEventListener("change", (e) => {
              const input = e.target.closest("[data-field-input]");
              if (!input) return;
              this._renameField(parseInt(input.dataset.col, 10), input.value);
            });
            ui.gridWrap.addEventListener("paste", (e) => this._onGridPaste(e));
            ui.gridWrap.addEventListener("click", (e) => {
              const btn = e.target.closest("[data-grid-action]");
              if (!btn) return;
              if (btn.dataset.gridAction === "delete-row") {
                this._deleteRow(parseInt(btn.dataset.row, 10));
              } else if (btn.dataset.gridAction === "delete-col") {
                this._deleteField(parseInt(btn.dataset.col, 10));
              }
            });
          },

          _getState: function () {
            if (!this._state) {
              this._state = {
                view: "list",
                list: [],
                draft: null,
                tableIndex: 0,
                page: 0,
                dirty: false,
                structural: false,
                isNew: false,
              };
            }
            return this._state;
          },

          _newId: function () {
            return `local_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
          },

          _clone: function (value) {
            return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
          },

          _cellText: function (value) {
            if (value === undefined || value === null) return "";
            if (typeof value === "string") return value;
            if (typeof value === "number" || typeof value === "boolean") return String(value);
            throw new Error("单元格只能包含文本、数字或空值");
          },

          _normalizeFieldNames: function (names) {
            const used = new Set();
            return (names || []).map((raw, index) => {
              const base = String(raw === undefined || raw === null ? "" : raw).trim() || `列${index + 1}`;
              let candidate = base;
              let n = 2;
              while (used.has(candidate) || candidate === "__proto__") {
                candidate = `${base}_${n++}`;
              }
              used.add(candidate);
              return candidate;
            });
          },

          _uniqueFieldName: function (base, fields) {
            const used = new Set(fields || []);
            let name = String(base || "字段").trim() || "字段";
            let n = 2;
            while (used.has(name) || name === "__proto__") name = `${base}_${n++}`;
            return name;
          },

          _makeTableName: function (raw, usedLower) {
            let base = String(raw === undefined || raw === null ? "" : raw)
              .trim()
              .replace(/[\[\]:*?\/\\\x00-\x1f]/g, "_");
            if (!base) base = "表";
            base = base.slice(0, 31);
            let candidate = base;
            let n = 2;
            while (usedLower && usedLower.has(candidate.toLowerCase())) {
              const suffix = `_${n++}`;
              candidate = `${base.slice(0, 31 - suffix.length)}${suffix}`;
            }
            return candidate;
          },

          _uniqueDatasetName: function (base, metas, excludeId) {
            const used = new Set((metas || []).filter((m) => m.id !== excludeId).map((m) => String(m.name || "")));
            const clean = String(base || "").trim() || "本地数据表";
            if (!used.has(clean)) return clean;
            let n = 2;
            while (used.has(`${clean} ${n}`)) n++;
            return `${clean} ${n}`;
          },

          validateDataset: function (raw) {
            if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
              throw new Error("数据表结构无效");
            }
            const name = String(raw.name === undefined || raw.name === null ? "" : raw.name).trim();
            if (!name) throw new Error("数据表名称不能为空");
            if (!Array.isArray(raw.tables) || raw.tables.length === 0) {
              throw new Error("数据表至少需要一张表");
            }
            const usedTables = new Set();
            const tables = raw.tables.map((table, tableIndex) => {
              if (!table || typeof table !== "object" || Array.isArray(table)) {
                throw new Error(`第 ${tableIndex + 1} 张表结构无效`);
              }
              const tableName = String(table.name === undefined || table.name === null ? "" : table.name).trim();
              if (!tableName) throw new Error(`第 ${tableIndex + 1} 张表缺少名称`);
              if (tableName.length > 31) throw new Error(`表名 "${tableName}" 超过 31 个字符`);
              if (/[\[\]:*?\/\\\x00-\x1f]/.test(tableName)) {
                throw new Error(`表名 "${tableName}" 包含不允许的字符`);
              }
              const lower = tableName.toLowerCase();
              if (usedTables.has(lower)) throw new Error(`表名 "${tableName}" 重复`);
              usedTables.add(lower);
              if (!Array.isArray(table.fields) || table.fields.length === 0) {
                throw new Error(`表 "${tableName}" 至少需要一列`);
              }
              const fields = [];
              const seenFields = new Set();
              table.fields.forEach((field, fieldIndex) => {
                const clean = String(field === undefined || field === null ? "" : field).trim();
                if (!clean) throw new Error(`表 "${tableName}" 第 ${fieldIndex + 1} 列缺少列名`);
                if (clean === "__proto__") throw new Error(`表 "${tableName}" 的列名 "__proto__" 不可用`);
                if (seenFields.has(clean)) throw new Error(`表 "${tableName}" 的列名 "${clean}" 重复`);
                seenFields.add(clean);
                fields.push(clean);
              });
              if (!Array.isArray(table.rows)) throw new Error(`表 "${tableName}" 的数据行格式无效`);
              const rows = table.rows.map((row, rowIndex) => {
                if (!row || typeof row !== "object" || Array.isArray(row)) {
                  throw new Error(`表 "${tableName}" 第 ${rowIndex + 1} 行格式无效`);
                }
                Object.keys(row).forEach((key) => {
                  if (!seenFields.has(key)) {
                    let extra = "";
                    try {
                      extra = this._cellText(row[key]);
                    } catch (e) {
                      throw new Error(`表 "${tableName}" 第 ${rowIndex + 1} 行包含无法保存的值`);
                    }
                    if (extra !== "") {
                      throw new Error(`表 "${tableName}" 第 ${rowIndex + 1} 行包含未定义列 "${key}"`);
                    }
                  }
                });
                const out = {};
                fields.forEach((field) => {
                  try {
                    out[field] = this._cellText(row[field]);
                  } catch (e) {
                    throw new Error(`表 "${tableName}" 第 ${rowIndex + 1} 行包含无法保存的值`);
                  }
                });
                return out;
              });
              return { name: tableName, fields, rows };
            });
            const updatedAt = typeof raw.updatedAt === "string" && raw.updatedAt ? raw.updatedAt : new Date().toISOString();
            return {
              schema: 1,
              id: typeof raw.id === "string" && raw.id ? raw.id : this._newId(),
              name,
              updatedAt,
              tables,
            };
          },

          _metaFromDataset: function (dataset) {
            const rowCount = dataset.tables.reduce((sum, t) => sum + t.rows.length, 0);
            return {
              id: dataset.id,
              name: dataset.name,
              updatedAt: dataset.updatedAt,
              tableCount: dataset.tables.length,
              rowCount,
            };
          },

          _dataKey: function (id) {
            return this.DATA_PREFIX + id;
          },

          _metaKey: function (id) {
            return this.META_PREFIX + id;
          },

          list: async function () {
            const keys = await idbKeyval.keys();
            const dataIds = new Set();
            const metaIds = new Set();
            keys.forEach((key) => {
              if (typeof key !== "string") return;
              if (key.startsWith(this.DATA_PREFIX)) dataIds.add(key.slice(this.DATA_PREFIX.length));
              else if (key.startsWith(this.META_PREFIX)) metaIds.add(key.slice(this.META_PREFIX.length));
            });
            const metas = [];
            for (const id of [...metaIds]) {
              const meta = await idbKeyval.get(this._metaKey(id));
              if (dataIds.has(id) && meta) {
                metas.push(meta);
              } else {
                await idbKeyval.del(this._metaKey(id));
              }
            }
            for (const id of [...dataIds]) {
              if (metaIds.has(id)) continue;
              const dataset = await idbKeyval.get(this._dataKey(id));
              if (!dataset) continue;
              try {
                const normalized = this.validateDataset(dataset);
                const meta = this._metaFromDataset(normalized);
                await idbKeyval.set(this._metaKey(id), meta);
                metas.push(meta);
              } catch (e) {
                console.warn("无法识别本地数据记录", id, e);
              }
            }
            return metas.sort((a, b) => String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
          },

          load: async function (id) {
            if (!id) return null;
            const raw = await idbKeyval.get(this._dataKey(id));
            if (!raw) return null;
            return this.validateDataset(raw);
          },

          saveDataset: async function (raw) {
            const dataset = this.validateDataset(raw);
            dataset.updatedAt = new Date().toISOString();
            await idbKeyval.set(this._dataKey(dataset.id), dataset);
            await idbKeyval.set(this._metaKey(dataset.id), this._metaFromDataset(dataset));
            return this._clone(dataset);
          },

          removeDataset: async function (id) {
            await idbKeyval.del(this._dataKey(id));
            await idbKeyval.del(this._metaKey(id));
          },

          toWorkbook: function (dataset) {
            const workbook = { SheetNames: [], Sheets: {} };
            (dataset.tables || []).forEach((table) => {
              const worksheet = {};
              table.fields.forEach((field, col) => {
                worksheet[XLSX.utils.encode_cell({ r: 0, c: col })] = { t: "s", v: String(field) };
              });
              table.rows.forEach((row, rowIndex) => {
                table.fields.forEach((field, col) => {
                  worksheet[XLSX.utils.encode_cell({ r: rowIndex + 1, c: col })] = {
                    t: "s",
                    v: this._cellText(row[field]),
                  };
                });
              });
              worksheet["!ref"] = XLSX.utils.encode_range({
                s: { r: 0, c: 0 },
                e: { r: Math.max(0, table.rows.length), c: Math.max(0, table.fields.length - 1) },
              });
              workbook.SheetNames.push(table.name);
              workbook.Sheets[table.name] = worksheet;
            });
            return workbook;
          },

          fromWorkbook: function (workbook, fileName) {
            const tables = [];
            let skipped = 0;
            const usedTables = new Set();
            (workbook?.SheetNames || []).forEach((sheetName) => {
              const worksheet = workbook.Sheets?.[sheetName];
              if (!worksheet || !worksheet["!ref"]) {
                skipped++;
                return;
              }
              let sourceRows;
              let headerRow;
              try {
                sourceRows = XLSX.utils.sheet_to_json(worksheet, {
                  raw: false,
                  dateNF: "yyyy-mm-dd",
                  defval: "",
                });
                headerRow =
                  XLSX.utils.sheet_to_json(worksheet, {
                    header: 1,
                    raw: false,
                    dateNF: "yyyy-mm-dd",
                    defval: "",
                  })[0] || [];
              } catch (e) {
                skipped++;
                return;
              }
              const sourceKeys = [];
              const keyToField = new Map();
              const fields = [];
              const usedFields = new Set();
              const addKey = (key) => {
                if (keyToField.has(key)) return;
                const base = String(key).trim() || `列${fields.length + 1}`;
                let candidate = base;
                let n = 2;
                while (usedFields.has(candidate) || candidate === "__proto__") candidate = `${base}_${n++}`;
                usedFields.add(candidate);
                fields.push(candidate);
                sourceKeys.push(key);
                keyToField.set(key, candidate);
              };
              sourceRows.forEach((row) => Object.keys(row).forEach(addKey));
              if (fields.length === 0) {
                this._normalizeFieldNames(headerRow).forEach((field) => {
                  if (field === "__proto__" || usedFields.has(field)) return;
                  usedFields.add(field);
                  fields.push(field);
                });
              }
              if (fields.length === 0) {
                skipped++;
                return;
              }
              const rows = sourceRows.map((sourceRow) => {
                const out = {};
                fields.forEach((field, index) => {
                  const key = sourceKeys[index];
                  out[field] = this._cellText(key === undefined ? "" : sourceRow[key]);
                });
                return out;
              });
              const tableName = this._makeTableName(sheetName, usedTables);
              usedTables.add(tableName.toLowerCase());
              tables.push({ name: tableName, fields, rows });
            });
            const base = String(fileName || "本地数据").replace(/\.[^.]+$/, "").trim() || "本地数据";
            return { name: base, tables, skipped };
          },

          parseDelimited: function (text) {
            let source = String(text === undefined || text === null ? "" : text).replace(/^\uFEFF/, "");
            source = source.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
            if (!source) return [];
            const firstLine = source.split("\n")[0] || "";
            const tabCount = (firstLine.match(/\t/g) || []).length;
            const commaCount = (firstLine.match(/,/g) || []).length;
            const semicolonCount = (firstLine.match(/;/g) || []).length;
            let delimiter = "\t";
            if (tabCount === 0) {
              if (commaCount >= semicolonCount && commaCount > 0) delimiter = ",";
              else if (semicolonCount > 0) delimiter = ";";
            } else if (commaCount > tabCount && commaCount >= semicolonCount) {
              delimiter = ",";
            }
            const rows = [];
            let row = [];
            let cell = "";
            let inQuotes = false;
            for (let i = 0; i < source.length; i++) {
              const ch = source[i];
              if (inQuotes) {
                if (ch === '"') {
                  if (source[i + 1] === '"') {
                    cell += '"';
                    i++;
                  } else {
                    inQuotes = false;
                  }
                } else {
                  cell += ch;
                }
                continue;
              }
              if (ch === '"' && cell === "") {
                inQuotes = true;
              } else if (ch === delimiter) {
                row.push(cell);
                cell = "";
              } else if (ch === "\n") {
                row.push(cell);
                rows.push(row);
                row = [];
                cell = "";
              } else {
                cell += ch;
              }
            }
            if (cell !== "" || row.length > 0) {
              row.push(cell);
              rows.push(row);
            }
            return rows;
          },

          _trimMatrix: function (matrix) {
            const rows = (matrix || []).map((row) => row.map((cell) => String(cell === undefined || cell === null ? "" : cell)));
            while (rows.length && rows[rows.length - 1].every((cell) => cell.trim() === "")) rows.pop();
            let maxCols = rows.reduce((max, row) => Math.max(max, row.length), 0);
            while (maxCols > 0 && rows.every((row) => String(row[maxCols - 1] ?? "").trim() === "")) maxCols--;
            return rows.map((row) => row.slice(0, maxCols));
          },

          _tableFromMatrix: function (matrix) {
            const rows = this._trimMatrix(matrix);
            if (rows.length === 0) throw new Error("没有可导入的数据");
            const maxCols = rows.reduce((max, row) => Math.max(max, row.length), 0);
            if (maxCols === 0) throw new Error("没有可导入的数据");
            const header = Array.from({ length: maxCols }, (_, index) => rows[0][index] ?? "");
            const fields = this._normalizeFieldNames(header);
            const dataRows = rows.slice(1).map((row) => {
              const out = {};
              fields.forEach((field, index) => {
                out[field] = String(row[index] ?? "");
              });
              return out;
            });
            return { fields, rows: dataRows };
          },

          _uniqueTableName: function (base, tables, ignoreIndex) {
            const used = new Set(tables.filter((_, i) => i !== ignoreIndex).map((t) => t.name.toLowerCase()));
            let candidate = this._makeTableName(base, used);
            let n = 2;
            while (used.has(candidate.toLowerCase())) {
              const suffix = `_${n++}`;
              candidate = `${String(base).slice(0, 31 - suffix.length)}${suffix}`;
            }
            return candidate;
          },

          _currentTable: function () {
            const state = this._getState();
            if (!state.draft) return null;
            const tables = state.draft.tables;
            if (state.tableIndex < 0 || state.tableIndex >= tables.length) state.tableIndex = 0;
            return tables[state.tableIndex] || null;
          },

          _markDirty: function (structural) {
            const state = this._getState();
            state.dirty = true;
            if (structural) state.structural = true;
            this._syncDirtyLabel();
          },

          _syncDirtyLabel: function () {
            const ui = this._getUI();
            if (!ui.dirtyLabel) return;
            ui.dirtyLabel.classList.toggle("hidden", !this._getState().dirty);
          },

          _setView: function (view) {
            const ui = this._getUI();
            const state = this._getState();
            state.view = view;
            if (ui.listView) ui.listView.classList.toggle("hidden", view !== "list");
            if (ui.editView) {
              ui.editView.classList.toggle("hidden", view !== "edit");
              ui.editView.classList.toggle("flex", view === "edit");
            }
          },

          _resetState: function () {
            this._state = {
              view: "list",
              list: [],
              draft: null,
              tableIndex: 0,
              page: 0,
              dirty: false,
              structural: false,
              isNew: false,
            };
          },

          openManager: async function () {
            this._ensureBound();
            this._getState();
            this._setView("list");
            App.ui.showModal("localDataModal");
            await this._refreshList();
          },

          editActiveDataset: async function () {
            const id = App.state.dataSource.datasetId;
            if (App.state.dataSource.sourceKind !== "local" || !id) return;
            this._ensureBound();
            App.ui.showModal("localDataModal");
            await this.editDataset(id);
          },

          requestClose: function () {
            const state = this._getState();
            if (state.view === "edit" && state.dirty) {
              if (!window.confirm("有未保存的修改，确定放弃并关闭吗？")) return;
            }
            this._hideTextImport();
            this._resetState();
            App.ui.hideModal("localDataModal");
          },

          backToList: async function () {
            const state = this._getState();
            if (state.view === "edit" && state.dirty) {
              if (!window.confirm("有未保存的修改，确定放弃并返回列表吗？")) return;
            }
            this._hideTextImport();
            this._resetState();
            this._setView("list");
            await this._refreshList();
          },

          _showList: async function () {
            this._hideTextImport();
            this._resetState();
            this._setView("list");
            await this._refreshList();
          },

          _refreshList: async function () {
            const ui = this._getUI();
            if (!ui.list) return;
            ui.list.innerHTML = '<div class="text-center text-xs text-slate-400 py-12">正在读取本地数据…</div>';
            try {
              const metas = await this.list();
              this._getState().list = metas;
              this._renderList(metas);
            } catch (e) {
              console.error(e);
              ui.list.innerHTML = '<div class="text-center text-xs text-red-500 py-12">读取本地数据失败</div>';
              Utils.toast("读取本地数据失败", "error");
            }
          },

          _renderList: function (metas) {
            const ui = this._getUI();
            if (!metas.length) {
              ui.list.innerHTML =
                '<div class="text-center text-xs text-slate-400 py-14">还没有本地数据源，点击“新建数据表”开始录入。</div>';
              return;
            }
            const activeId = App.state.dataSource.sourceKind === "local" ? App.state.dataSource.datasetId : "";
            ui.list.innerHTML = metas
              .map((meta) => {
                const isActive = meta.id === activeId;
                const updated = meta.updatedAt ? new Date(meta.updatedAt) : null;
                const updatedText =
                  updated && !isNaN(updated.getTime())
                    ? updated.toLocaleString("zh-CN", {
                        year: "numeric",
                        month: "2-digit",
                        day: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "";
                return `<div class="rounded-lg border ${isActive ? "border-green-300 bg-green-50/40" : "border-slate-200 bg-white"} px-4 py-3 flex items-center gap-3">
                  <div class="w-9 h-9 rounded-lg ${isActive ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"} flex items-center justify-center shrink-0">
                    <i class="ph ph-table text-lg"></i>
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-2">
                      <span class="text-sm font-bold text-slate-700 truncate">${Utils.escapeHtml(meta.name)}</span>
                      ${isActive ? '<span class="text-[10px] px-1.5 py-0.5 rounded-full bg-green-600 text-white shrink-0">正在使用</span>' : ""}
                    </div>
                    <div class="text-[11px] text-slate-400 mt-1">${Number(meta.tableCount) || 0} 张表 · ${Number(meta.rowCount) || 0} 行${updatedText ? ` · 更新于 ${updatedText}` : ""}</div>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button data-action="use" data-id="${Utils.escapeHtml(meta.id)}" class="px-2.5 py-1.5 rounded bg-slate-800 text-white hover:bg-slate-700 text-xs font-medium">${isActive ? "重新载入" : "使用"}</button>
                    <button data-action="edit" data-id="${Utils.escapeHtml(meta.id)}" class="px-2.5 py-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs">编辑</button>
                    <button data-action="json" data-id="${Utils.escapeHtml(meta.id)}" class="px-2.5 py-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs" title="导出 JSON 备份">JSON</button>
                    <button data-action="excel" data-id="${Utils.escapeHtml(meta.id)}" class="px-2.5 py-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs" title="导出 Excel">Excel</button>
                    <button data-action="delete" data-id="${Utils.escapeHtml(meta.id)}" class="w-7 h-7 rounded border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 flex items-center justify-center" title="删除">
                      <i class="ph ph-trash"></i>
                    </button>
                  </div>
                </div>`;
              })
              .join("");
          },

          _onListAction: async function (action, id) {
            const state = this._getState();
            const meta = state.list.find((m) => m.id === id);
            if (!meta) return;
            try {
              if (action === "use") {
                const ok = await App.dataSource.loadLocalDataset(id);
                if (ok) {
                  this._resetState();
                  App.ui.hideModal("localDataModal");
                }
              } else if (action === "edit") {
                await this.editDataset(id);
              } else if (action === "json") {
                await this.exportDatasetJSON(id);
              } else if (action === "excel") {
                await this.exportDatasetExcel(id);
              } else if (action === "delete") {
                const isActive = App.state.dataSource.sourceKind === "local" && App.state.dataSource.datasetId === id;
                const message = isActive
                  ? `“${meta.name}”正在使用，删除后会清空当前数据源和批量页，确定删除吗？`
                  : `确定删除“${meta.name}”吗？此操作不能撤销。`;
                if (!window.confirm(message)) return;
                await this.removeDataset(id);
                if (isActive) await App.dataSource.close();
                await this._refreshList();
                Utils.toast("已删除本地数据表", "success");
              }
            } catch (e) {
              console.error(e);
              Utils.toast(e.message || "操作失败", "error");
            }
          },

          newDataset: async function () {
            const metas = await this.list().catch(() => []);
            const state = this._getState();
            state.draft = {
              schema: 1,
              id: this._newId(),
              name: this._uniqueDatasetName("未命名数据表", metas),
              updatedAt: new Date().toISOString(),
              tables: [{ name: "表1", fields: ["字段1"], rows: [] }],
            };
            state.tableIndex = 0;
            state.page = 0;
            state.dirty = false;
            state.structural = false;
            state.isNew = true;
            this._setView("edit");
            this._renderEditor();
          },

          editDataset: async function (id) {
            try {
              const dataset = await this.load(id);
              if (!dataset) {
                Utils.toast("找不到该本地数据表", "error");
                return;
              }
              const state = this._getState();
              state.draft = dataset;
              state.tableIndex = 0;
              state.page = 0;
              state.dirty = false;
              state.structural = false;
              state.isNew = false;
              this._hideTextImport();
              this._setView("edit");
              this._renderEditor();
            } catch (e) {
              console.error(e);
              Utils.toast(e.message || "读取本地数据表失败", "error");
            }
          },

          _renderEditor: function () {
            const ui = this._getUI();
            const state = this._getState();
            const draft = state.draft;
            if (!draft) return;
            ui.nameInput.value = draft.name;
            this._syncDirtyLabel();
            this._renderTabs();
            this._renderGrid();
          },

          _renderTabs: function () {
            const ui = this._getUI();
            const state = this._getState();
            const draft = state.draft;
            const tabs = draft.tables
              .map((table, index) => {
                const active = index === state.tableIndex;
                return `<button data-table-index="${index}" class="px-3 py-2 text-xs border-b-2 whitespace-nowrap transition ${active ? "border-red-500 text-red-600 font-bold" : "border-transparent text-slate-500 hover:text-slate-700"}">${Utils.escapeHtml(table.name)}</button>`;
              })
              .join("");
            ui.tabs.innerHTML = `${tabs}<button onclick="App.localData.addTable()" class="px-3 py-2 text-xs text-slate-400 hover:text-red-600 whitespace-nowrap"><i class="ph ph-plus"></i> 添加表</button>`;
          },

          _renderGrid: function () {
            const ui = this._getUI();
            const state = this._getState();
            const table = this._currentTable();
            if (!table) return;
            const totalPages = Math.max(1, Math.ceil(table.rows.length / this.PAGE_SIZE));
            if (state.page < 0) state.page = 0;
            if (state.page >= totalPages) state.page = totalPages - 1;
            const start = state.page * this.PAGE_SIZE;
            const end = Math.min(table.rows.length, start + this.PAGE_SIZE);
            const header = table.fields
              .map(
                (field, col) =>
                  `<th><div class="local-field-head"><input class="local-field-input" data-field-input data-col="${col}" value="${Utils.escapeHtml(field)}" title="点击修改列名" /><button class="local-grid-icon-btn" data-grid-action="delete-col" data-col="${col}" title="删除列"><i class="ph ph-x text-xs"></i></button></div></th>`,
              )
              .join("");
            let body = "";
            for (let r = start; r < end; r++) {
              const row = table.rows[r] || {};
              const cells = table.fields
                .map(
                  (field, col) =>
                    `<td><input class="local-cell-input" data-cell-row="${r}" data-col="${col}" value="${Utils.escapeHtml(row[field] ?? "")}" autocomplete="off" /></td>`,
                )
                .join("");
              body += `<tr><td class="local-rownum">${r + 1}</td>${cells}<td><button class="local-grid-icon-btn" data-grid-action="delete-row" data-row="${r}" title="删除行"><i class="ph ph-trash text-xs"></i></button></td></tr>`;
            }
            if (!body) {
              body = `<tr><td class="local-rownum">-</td><td colspan="${table.fields.length + 1}" class="px-4 py-8 text-center text-xs text-slate-400">此表还没有数据，点击“添加行”或在单元格粘贴内容。</td></tr>`;
            }
            ui.gridWrap.innerHTML = `<table class="local-data-grid"><thead><tr><th class="local-rownum">#</th>${header}<th></th></tr></thead><tbody>${body}</tbody></table>`;
            ui.pageInfo.textContent = `第 ${state.page + 1} / ${totalPages} 页`;
            ui.prevPage.disabled = state.page <= 0;
            ui.nextPage.disabled = state.page >= totalPages - 1;
            ui.prevPage.classList.toggle("opacity-40", state.page <= 0);
            ui.nextPage.classList.toggle("opacity-40", state.page >= totalPages - 1);
          },

          changePage: function (delta) {
            const table = this._currentTable();
            if (!table) return;
            const totalPages = Math.max(1, Math.ceil(table.rows.length / this.PAGE_SIZE));
            const next = Math.min(totalPages - 1, Math.max(0, this._getState().page + delta));
            this._getState().page = next;
            this._renderGrid();
          },

          addTable: function () {
            const state = this._getState();
            if (!state.draft) return;
            const base = `表${state.draft.tables.length + 1}`;
            const name = this._uniqueTableName(base, state.draft.tables, -1);
            state.draft.tables.push({ name, fields: ["字段1"], rows: [] });
            state.tableIndex = state.draft.tables.length - 1;
            state.page = 0;
            this._markDirty(true);
            this._renderEditor();
          },

          renameTable: function () {
            const table = this._currentTable();
            const state = this._getState();
            if (!table) return;
            const input = window.prompt("输入新的表名（1–31 个字符，不含 []:*?/\\）", table.name);
            if (input === null) return;
            const name = input.trim();
            if (!name) return Utils.toast("表名不能为空", "error");
            if (name.length > 31) return Utils.toast("表名不能超过 31 个字符", "error");
            if (/[\[\]:*?\/\\\x00-\x1f]/.test(name)) return Utils.toast("表名包含不允许的字符", "error");
            const exists = state.draft.tables.some(
              (t, index) => index !== state.tableIndex && t.name.toLowerCase() === name.toLowerCase(),
            );
            if (exists) return Utils.toast("表名已存在", "error");
            if (name === table.name) return;
            table.name = name;
            this._markDirty(true);
            this._renderEditor();
          },

          deleteTable: function () {
            const state = this._getState();
            if (!state.draft) return;
            if (state.draft.tables.length <= 1) {
              Utils.toast("至少保留一张表", "error");
              return;
            }
            const table = this._currentTable();
            if (!table) return;
            if (!window.confirm(`确定删除表“${table.name}”及其全部数据吗？`)) return;
            state.draft.tables.splice(state.tableIndex, 1);
            state.tableIndex = Math.min(state.tableIndex, state.draft.tables.length - 1);
            state.page = 0;
            this._markDirty(true);
            this._renderEditor();
          },

          addRow: function () {
            const table = this._currentTable();
            if (!table) return;
            const row = {};
            table.fields.forEach((field) => {
              row[field] = "";
            });
            table.rows.push(row);
            this._getState().page = Math.floor((table.rows.length - 1) / this.PAGE_SIZE);
            this._markDirty(true);
            this._renderGrid();
          },

          addField: function () {
            const table = this._currentTable();
            if (!table) return;
            const name = this._uniqueFieldName(`字段${table.fields.length + 1}`, table.fields);
            table.fields.push(name);
            table.rows.forEach((row) => {
              row[name] = "";
            });
            this._markDirty(true);
            this._renderGrid();
          },

          _renameField: function (col, raw) {
            const table = this._currentTable();
            if (!table || !table.fields[col]) return;
            const oldName = table.fields[col];
            const name = String(raw === undefined || raw === null ? "" : raw).trim();
            if (name === oldName) return;
            if (!name) {
              Utils.toast("列名不能为空", "error");
              this._renderGrid();
              return;
            }
            if (name === "__proto__" || table.fields.some((field, index) => index !== col && field === name)) {
              Utils.toast("列名重复或不可用", "error");
              this._renderGrid();
              return;
            }
            table.rows = table.rows.map((row) => {
              const next = {};
              table.fields.forEach((field, index) => {
                next[index === col ? name : field] = row[field] ?? "";
              });
              return next;
            });
            table.fields[col] = name;
            this._markDirty(true);
            this._renderGrid();
          },

          _deleteField: function (col) {
            const table = this._currentTable();
            if (!table || !table.fields[col]) return;
            if (table.fields.length <= 1) {
              Utils.toast("每张表至少保留一列", "error");
              return;
            }
            if (!window.confirm(`确定删除列“${table.fields[col]}”及其整列数据吗？`)) return;
            const field = table.fields[col];
            table.fields.splice(col, 1);
            table.rows.forEach((row) => {
              delete row[field];
            });
            this._markDirty(true);
            this._renderGrid();
          },

          _deleteRow: function (rowIndex) {
            const table = this._currentTable();
            if (!table || !table.rows[rowIndex]) return;
            const row = table.rows[rowIndex];
            const hasContent = table.fields.some((field) => String(row[field] ?? "") !== "");
            if (hasContent && !window.confirm(`确定删除第 ${rowIndex + 1} 行吗？`)) return;
            table.rows.splice(rowIndex, 1);
            const totalPages = Math.max(1, Math.ceil(table.rows.length / this.PAGE_SIZE));
            this._getState().page = Math.min(this._getState().page, totalPages - 1);
            this._markDirty(true);
            this._renderGrid();
          },

          _onGridPaste: function (e) {
            const input = e.target.closest("[data-cell-row]");
            if (!input || !this._state || !this._state.draft) return;
            const text = e.clipboardData ? e.clipboardData.getData("text/plain") : "";
            if (!text || (!text.includes("\t") && !text.includes("\n") && !text.includes("\r"))) return;
            const matrix = this._trimMatrix(this.parseDelimited(text));
            if (!matrix.length) return;
            e.preventDefault();
            const table = this._currentTable();
            if (!table) return;
            const startRow = parseInt(input.dataset.cellRow, 10) || 0;
            const startCol = parseInt(input.dataset.col, 10) || 0;
            const oldRowCount = table.rows.length;
            const oldFieldCount = table.fields.length;
            const width = matrix.reduce((max, row) => Math.max(max, row.length), 0);
            for (let c = table.fields.length; c < startCol + width; c++) {
              table.fields.push(this._uniqueFieldName(`字段${table.fields.length + 1}`, table.fields));
            }
            table.rows.forEach((row) => {
              table.fields.forEach((field) => {
                if (!(field in row)) row[field] = "";
              });
            });
            while (table.rows.length < startRow + matrix.length) {
              const row = {};
              table.fields.forEach((field) => {
                row[field] = "";
              });
              table.rows.push(row);
            }
            matrix.forEach((cells, r) => {
              cells.forEach((value, c) => {
                const colIndex = startCol + c;
                if (table.fields[colIndex]) table.rows[startRow + r][table.fields[colIndex]] = value;
              });
            });
            this._getState().page = Math.floor(startRow / this.PAGE_SIZE);
            this._markDirty(table.rows.length > oldRowCount || table.fields.length > oldFieldCount);
            this._renderGrid();
          },

          showTextImport: function () {
            const ui = this._getUI();
            if (!ui.textPanel) return;
            ui.gridSection.classList.add("hidden");
            ui.textPanel.classList.remove("hidden");
            ui.textPanel.classList.add("flex");
            ui.textInput.value = "";
            setTimeout(() => ui.textInput.focus(), 0);
          },

          _hideTextImport: function () {
            const ui = this._getUI();
            if (!ui.textPanel) return;
            if (ui.textPanel.classList.contains("hidden")) return;
            ui.textPanel.classList.add("hidden");
            ui.textPanel.classList.remove("flex");
            ui.gridSection.classList.remove("hidden");
          },

          hideTextImport: function () {
            this._hideTextImport();
          },

          applyTextImport: function () {
            const ui = this._getUI();
            const table = this._currentTable();
            if (!table) return;
            try {
              const parsed = this._tableFromMatrix(this.parseDelimited(ui.textInput.value));
              if (table.rows.length > 0 && !window.confirm("导入会替换当前表的字段和全部数据，确定继续吗？")) return;
              table.fields = parsed.fields;
              table.rows = parsed.rows;
              this._getState().page = 0;
              this._markDirty(true);
              this._hideTextImport();
              this._renderEditor();
              Utils.toast(`已导入 ${parsed.rows.length} 行，保存后生效`);
            } catch (e) {
              Utils.toast(e.message || "文本解析失败", "error");
            }
          },

          saveDraft: async function () {
            if (this._saving) return;
            const ui = this._getUI();
            const state = this._getState();
            if (!state.draft) return;
            state.draft.name = ui.nameInput.value;
            let dataset;
            try {
              dataset = this.validateDataset(state.draft);
            } catch (e) {
              Utils.toast(e.message || "数据表内容无效", "error");
              return;
            }
            const activeId = App.state.dataSource.sourceKind === "local" ? App.state.dataSource.datasetId : "";
            if (activeId === dataset.id && state.structural && !App.state.dataSource.identityField) {
              if (
                !window.confirm(
                  "当前数据表正在使用，且未设置唯一标识字段。插入、删除行或修改表结构后，按行号保存的手工修改可能对应到其他记录。确定保存吗？",
                )
              ) {
                return;
              }
            }
            this._saving = true;
            try {
              await this.saveDataset(dataset);
              if (activeId === dataset.id) {
                const reloaded = await App.dataSource.reloadLocalDataset(dataset.id);
                if (!reloaded) Utils.toast("已保存，但重新载入数据源失败", "error");
              }
              state.dirty = false;
              state.structural = false;
              this._syncDirtyLabel();
              const wasNew = state.isNew;
              await this._showList();
              Utils.toast(wasNew ? "已创建本地数据表" : "本地数据表已保存", "success");
            } catch (e) {
              console.error(e);
              Utils.toast(`保存失败：${e.message || "IndexedDB 写入失败"}`, "error");
            } finally {
              this._saving = false;
            }
          },

          saveActiveExcelAsLocal: async function () {
            if (this._savingAsLocal) return;
            const source = App.state.dataSource;
            if (!source.isActive || !source.workbook) {
              Utils.toast("请先打开 Excel 文件", "error");
              return;
            }
            if (source.sourceKind === "local") {
              Utils.toast("当前已经是本地数据源", "info");
              return;
            }
            this._savingAsLocal = true;
            try {
              const converted = this.fromWorkbook(source.workbook, source.fileName);
              if (!converted.tables.length) {
                Utils.toast("没有可保存的工作表", "error");
                return;
              }
              const metas = await this.list();
              const dataset = this.validateDataset({
                id: this._newId(),
                name: this._uniqueDatasetName(`${converted.name}（本地）`, metas),
                tables: converted.tables,
              });
              await this.saveDataset(dataset);
              const sheet = source.currentSheet;
              const reloaded = await App.dataSource.loadLocalDataset(dataset.id, {
                sheet,
                preserveIndex: true,
              });
              if (!reloaded) {
                Utils.toast("已另存为本地数据源，但切换数据源失败", "error");
                return;
              }
              Utils.toast(
                converted.skipped > 0
                  ? `已另存为本地数据源，跳过 ${converted.skipped} 张空表`
                  : "已另存为本地数据源",
                "success",
              );
            } catch (e) {
              console.error(e);
              Utils.toast(`另存失败：${e.message || "无法保存"}`, "error");
            } finally {
              this._savingAsLocal = false;
            }
          },

          _safeFileName: function (name) {
            return String(name || "本地数据").replace(/[\\/:*?"<>|]/g, "_").slice(0, 80) || "本地数据";
          },

          _downloadJSON: function (datasets, fileName) {
            const payload = {
              format: "paperstudio-local-datasets",
              version: 1,
              exportedAt: new Date().toISOString(),
              datasets,
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
            App.io._downloadBlob(blob, fileName);
          },

          exportDatasetJSON: async function (id) {
            const dataset = await this.load(id);
            if (!dataset) return Utils.toast("找不到该本地数据表", "error");
            this._downloadJSON([dataset], `${this._safeFileName(dataset.name)}.json`);
            Utils.toast("JSON 备份已导出", "success");
          },

          exportDatasetExcel: async function (id) {
            const dataset = await this.load(id);
            if (!dataset) return Utils.toast("找不到该本地数据表", "error");
            const workbook = this.toWorkbook(dataset);
            const data = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
            App.io._downloadBlob(
              new Blob([data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
              `${this._safeFileName(dataset.name)}.xlsx`,
            );
            Utils.toast("Excel 已导出", "success");
          },

          exportAll: async function () {
            try {
              const metas = await this.list();
              if (!metas.length) {
                Utils.toast("还没有可导出的本地数据", "info");
                return;
              }
              const datasets = [];
              for (const meta of metas) {
                const dataset = await this.load(meta.id);
                if (dataset) datasets.push(dataset);
              }
              if (!datasets.length) {
                Utils.toast("没有可导出的完整数据", "error");
                return;
              }
              this._downloadJSON(datasets, `PaperStudio_本地数据备份_${Date.now()}.json`);
              Utils.toast(`已导出 ${datasets.length} 个本地数据表`, "success");
            } catch (e) {
              console.error(e);
              Utils.toast("导出备份失败", "error");
            }
          },

          importBackup: async function () {
            let handle;
            try {
              [handle] = await window.showOpenFilePicker({
                types: [{ description: "JSON 备份", accept: { "application/json": [".json"] } }],
                multiple: false,
              });
            } catch (e) {
              if (e && e.name === "AbortError") return;
              console.error(e);
              Utils.toast("无法选择备份文件", "error");
              return;
            }
            try {
              const file = await handle.getFile();
              const parsed = JSON.parse(await file.text());
              if (
                !parsed ||
                parsed.format !== "paperstudio-local-datasets" ||
                parsed.version !== 1 ||
                !Array.isArray(parsed.datasets)
              ) {
                throw new Error("不是有效的本地数据备份");
              }
              const existing = new Set((await this.list()).map((m) => m.id));
              const datasets = parsed.datasets.map((raw) => {
                const dataset = this.validateDataset(raw);
                if (existing.has(dataset.id)) dataset.id = this._newId();
                existing.add(dataset.id);
                return dataset;
              });
              for (const dataset of datasets) {
                await this.saveDataset(dataset);
              }
              await this._refreshList();
              Utils.toast(`已导入 ${datasets.length} 个本地数据表`, "success");
            } catch (e) {
              console.error(e);
              Utils.toast(e instanceof SyntaxError ? "备份文件不是有效的 JSON" : e.message || "导入失败", "error");
            }
          },
        },

        dataSource: {
          _bindingRefreshTimer: null,
          _renderQueue: Promise.resolve(),
          _renderRequestSeq: 0,
          _pendingNavIndex: null,
          _navSeq: 0,

          scheduleBindingRefresh: function (delay = 100) {
            clearTimeout(this._bindingRefreshTimer);
            this._bindingRefreshTimer = setTimeout(() => {
              this._bindingRefreshTimer = null;
              this.refreshBindingState();
            }, delay);
          },

          cancelBindingRefresh: function () {
            clearTimeout(this._bindingRefreshTimer);
            this._bindingRefreshTimer = null;
          },

          getCanvasState: function () {
            const objs = App.canvas.getObjects();
            let hasBinding = false;
            let maxSerialCount = 0;
            objs.forEach((o) => {
              if (o.dataBinding && o.dataBinding.type === "variable" && o.dataBinding.field) {
                hasBinding = true;
              }

              if (o.isTable && o.tableData && o.tableData.cells) {
                o.tableData.cells.flat().forEach((cell) => {
                  if (cell.dataBinding && cell.dataBinding.type === "variable" && cell.dataBinding.field) {
                    hasBinding = true;
                  }
                });
              }

              if (o.isSerialNumber && o.serialConfig) {
                maxSerialCount = Math.max(maxSerialCount, o.serialConfig.generateCount || 1);
              }
            });
            return {
              hasBinding,
              maxSerialCount,
            };
          },
          openFile: async function () {
            try {
              const [handle] = await window.showOpenFilePicker({
                types: [
                  {
                    description: "Excel, CSV, or Text Files",
                    accept: {
                      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
                      "application/vnd.ms-excel": [".xls"],
                      "text/csv": [".csv"],
                      "application/csv": [".csv"],
                      "text/x-csv": [".csv"],
                      "text/plain": [".txt"]
                    }
                  }
                ],
                multiple: false,
              });
              let finalHandleId = null;
              let isExisting = false;
              try {
                const entries = await idbKeyval.entries();
                for (const [key, storedHandle] of entries) {
                  if (storedHandle && storedHandle.kind === "file" && typeof storedHandle.isSameEntry === "function") {
                    const isSame = await handle.isSameEntry(storedHandle);
                    if (isSame) {
                      finalHandleId = key;
                      isExisting = true;
                      break;
                    }
                  }
                }
              } catch (checkErr) {
                console.warn("检查重复句柄失败，将创建新 ID", checkErr);
              }

              if (!finalHandleId) {
                finalHandleId = Utils.generateUniqueId();
              }
              await idbKeyval.set(finalHandleId, handle);
              await this.loadFromHandle(handle, finalHandleId);
            } catch (err) {
              if (err.name !== "AbortError") {
                console.error(err);
                Utils.toast("打开文件失败", "error");
              }
            }
          },

          requestPermissionUI: function (handle) {
            return new Promise((resolve) => {
              const modal = document.getElementById("permissionModal");
              const nameLabel = document.getElementById("permFileName");
              const grantBtn = document.getElementById("permGrantBtn");
              const cancelBtn = document.getElementById("permCancelBtn");
              if (!modal) {
                return resolve(false);
              }

              nameLabel.innerText = handle.name;
              modal.classList.remove("hidden");
              const cleanup = () => {
                modal.classList.add("hidden");
                grantBtn.onclick = null;
                cancelBtn.onclick = null;
              };
              grantBtn.onclick = async () => {
                try {
                  const status = await handle.requestPermission({
                    mode: "read",
                  });
                  cleanup();
                  resolve(status === "granted");
                } catch (e) {
                  console.error(e);
                  cleanup();
                  resolve(false);
                }
              };
              cancelBtn.onclick = () => {
                cleanup();
                Utils.toast("已取消加载数据源", "info");
                resolve(false);
              };
            });
          },

          reloadFromFile: async function () {
            const s = App.state.dataSource;
            let handle = s.fileHandle;
            const handleId = s.fileHandleId;
            if (!handle && handleId) {
              try {
                handle = await idbKeyval.get(handleId);
              } catch (e) {}
            }

            if (handle) {
              await this.loadFromHandle(handle, handleId || s.fileHandleId);
            } else {
              this.openFile();
            }
          },

          loadFromHandle: async function (handle, handleId, opts = {}) {
            const isCurrent = typeof opts.isCurrent === "function" ? opts.isCurrent : () => true;
            if (!isCurrent()) return false;
            this.closePrintRows();
            let perm = await handle.queryPermission({
              mode: "read",
            });
            if (!isCurrent()) return false;
            if (perm !== "granted") {
              const granted = await this.requestPermissionUI(handle);
              if (!isCurrent()) return false;
              if (!granted) {
                await this.close({ isCurrent });
                return false;
              }
            }

            try {
              if (!isCurrent()) return false;
              App.ui.showLoading("正在读取数据源文件...");
	              App.batch.captureActive();
              App.canvas.renderOnAddRemove = false;
              let file;
              try {
                file = await handle.getFile();
              } catch (fileErr) {
                if (fileErr.name === "NotFoundError" || fileErr.name === "NotReadableError") {
                  if (handleId) await idbKeyval.del(handleId);
                  if (!isCurrent()) return false;
                  Utils.toast(`文件已失效: ${handle.name}`, "error");
                  await this.close({ isCurrent });
                  return false;
                }
                throw fileErr;
              }

              if (!isCurrent()) return false;
              App.ui.showLoading("正在解析数据源...");
              App.state.dataSource.lastModified = file.lastModified;
              let workbook;
              if (/\.(csv|txt)$/i.test(handle.name)) {
                // CSV/TXT：按文本解析，SheetJS 自动识别分隔符（逗号/Tab/分号）
                const buf = await file.arrayBuffer();
                let text = new TextDecoder("utf-8").decode(buf);
                if (text.includes("\uFFFD")) {
                  // UTF-8 解码出现替换符，多半是 GBK 编码（如 Excel 另存的 CSV），尝试按 GBK 解码
                  try {
                    text = new TextDecoder("gbk").decode(buf);
                  } catch (e) {}
                }
                workbook = XLSX.read(text, {
                  type: "string",
                  cellNF: true,
                  cellStyles: true,
                  cellText: true,
                  cellDates: false,
                  cellFormula: false,
                });
              } else {
                const arrayBuffer = await file.arrayBuffer();
                workbook = XLSX.read(arrayBuffer, {
                  type: "array",
                  cellNF: true,
                  cellStyles: true,
                  cellText: true,
                  cellDates: false,
                  cellFormula: false,
                });
              }
              if (!isCurrent()) return false;
              App.ui.showLoading("正在恢复数据预览...");
              const validSheetNames = workbook.SheetNames.filter((name) => {
                const ws = workbook.Sheets[name];
                return ws["!ref"];
              });
              if (validSheetNames.length === 0) {
                Utils.toast("导入失败：表格内容为空", "error");
                await this.close({ isCurrent });
                return false;
              }

              if (!isCurrent()) return false;
              const s = App.state.dataSource;
              s.fileHandle = handle;
              s.fileHandleId = handleId;
              s.sourceKind = "excel";
              s.datasetId = "";
              s.fileName = handle.name;
              s.workbook = workbook;
              s.sheetNames = validSheetNames;
              s.isActive = true;
              s.frozen = false;
              s.isUnavailable = false;
              s.unavailableReason = "";
              this._sheetCache = {};
              if (!s.currentSheet || !s.sheetNames.includes(s.currentSheet)) {
                s.currentSheet = s.sheetNames[0];
              }

              this.processCurrentSheet(true);
              const act = App.canvas.getActiveObject();
              if (act && act.dataBinding && act.dataBinding.type === "variable" && s.headers.length > 0) {
                act.dataBinding.sheet = s.currentSheet;
                act.dataBinding.field = s.headers[0];
                setTimeout(() => {
                  if (isCurrent()) App.ui.updateInspector();
                }, 0);
              }

	              App.batch.invalidate();
              if (App.state.paperType === "label" && App.state.label.mode === "preview") {
                await App.label.renderPreview({ isCurrent });
              } else {
                await this.renderPage(App.batch._restoreInstanceId ? App.state.batch.activePageIndex || 0 : 0, { isCurrent });
              }
              if (!isCurrent()) return false;
              this.updateNavUI();
              return true;
            } catch (e) {
              if (!isCurrent()) return false;
              console.error(e);
              Utils.toast("文件读取失败", "error");
              await this.close({ isCurrent });
              return false;
            } finally {
              if (isCurrent()) {
                App.canvas.renderOnAddRemove = true;
                App.canvas.requestRenderAll();
                App.ui.hideLoading();
                if (App.ui.updateOperationState) App.ui.updateOperationState();
              }
            }
          },

          loadLocalDataset: async function (id, opts = {}) {
            const isCurrent = typeof opts.isCurrent === "function" ? opts.isCurrent : () => true;
            if (!isCurrent()) return false;
            let dataset;
            let workbook;
            this._lastLocalLoadFailure = "";
            App.ui.showLoading("正在读取本地数据源...");
            try {
            try {
              dataset = await App.localData.load(id);
            } catch (e) {
              if (!isCurrent()) return false;
              console.error(e);
              this._lastLocalLoadFailure = "invalid";
              if (!opts.fromProject) Utils.toast(e.message || "本地数据源无法读取", "error");
              return false;
            }
            // IndexedDB 读取可能晚于项目加载超时；令牌过期后不得写入数据源、调用渲染或弹提示。
            if (!isCurrent()) return false;
            if (!dataset) {
              this._lastLocalLoadFailure = "missing";
              if (!opts.fromProject) Utils.toast("找不到该本地数据源", "error");
              return false;
            }
            App.ui.showLoading("正在解析本地数据源...");
            try {
              workbook = App.localData.toWorkbook(dataset);
            } catch (e) {
              if (!isCurrent()) return false;
              console.error(e);
              this._lastLocalLoadFailure = "invalid";
              if (!opts.fromProject) Utils.toast(e.message || "本地数据源无法读取", "error");
              return false;
            }
            if (!isCurrent()) return false;
            App.ui.showLoading("正在恢复数据预览...");
            try {
              if (!isCurrent()) return false;
              App.batch.captureActive();
              App.canvas.renderOnAddRemove = false;
              this.closePrintRows();
              if (App.ui.clearNoticesByPrefix) App.ui.clearNoticesByPrefix("image:");
              const s = App.state.dataSource;
              const sameDataset = s.sourceKind === "local" && s.datasetId === id;
              const preferredSheet = opts.sheet || (sameDataset ? s.currentSheet : "");
              s.fileHandle = null;
              s.fileHandleId = null;
              s.sourceKind = "local";
              s.datasetId = id;
              s.fileName = dataset.name;
              s.workbook = workbook;
              s.sheetNames = workbook.SheetNames.slice();
              s.currentSheet = workbook.SheetNames.includes(preferredSheet) ? preferredSheet : workbook.SheetNames[0] || "";
              s.isActive = true;
              s.frozen = false;
              s.isUnavailable = false;
              s.unavailableReason = "";
              if (!opts.preserveIndex && !sameDataset) App.state.currentDataIndex = 0;
              this._sheetCache = {};
              this.processCurrentSheet(true);
              App.batch.invalidate();
              if (App.state.paperType === "label" && App.state.label.mode === "preview") {
                await App.label.renderPreview({ isCurrent });
              } else {
                await this.renderPage(App.state.currentDataIndex || 0, { isCurrent });
              }
              if (!isCurrent()) return false;
              this.updateNavUI();
              return true;
            } catch (e) {
              if (!isCurrent()) return false;
              console.error(e);
              this._lastLocalLoadFailure = "render";
              if (!opts.fromProject) Utils.toast("本地数据源加载失败", "error");
              return false;
            } finally {
              if (isCurrent()) {
                App.canvas.renderOnAddRemove = true;
                App.canvas.requestRenderAll();
              }
            }
            } finally {
              if (isCurrent()) {
                App.ui.hideLoading();
                if (App.ui.updateOperationState) App.ui.updateOperationState();
              }
            }
          },

          reloadLocalDataset: async function (id) {
            return this.loadLocalDataset(id, { preserveIndex: true });
          },

          // 保留工程对缺失数据集的引用、绑定与批量实例，只标记数据源当前不可用。
          markSourceUnavailable: function (meta = {}, reason = "missing") {
            this.cancelBindingRefresh();
            const prev = App.state.dataSource || {};
            App.state.dataSource = {
              fileHandle: null,
              fileHandleId: meta.fileHandleId || prev.fileHandleId || "",
              sourceKind: meta.sourceKind || prev.sourceKind || "local",
              datasetId: meta.datasetId || prev.datasetId || "",
              fileName: meta.fileName || prev.fileName || "本地数据源",
              workbook: null,
              sheetNames: [],
              currentSheet: meta.currentSheet || prev.currentSheet || "",
              data: [],
              headers: [],
              isActive: false,
              copyField: prev.copyField || "",
              printRows: null,
              identityField: meta.identityField || prev.identityField || App.batch.state.identity.field || "",
              imgDirHandle: prev.imgDirHandle || null,
              imgDirId: meta.imgDirId || prev.imgDirId || null,
              imgDirCache: prev.imgDirCache || {},
              frozen: false,
              isUnavailable: true,
              unavailableReason: reason,
            };
            this._sheetCache = {};
            this._invalidateVirtual();
            this.updateUI();
            this.updateNavUI();
            if (App.ui && App.ui.updateOperationState) App.ui.updateOperationState();
          },

          _unavailableReasonText: function (reason) {
            if (reason === "invalid") return "内容已损坏或无法识别";
            if (reason === "render") return "读取时发生错误";
            return "已被删除或不在当前浏览器中";
          },

          updateUnavailableUI: function () {
            const panel = document.getElementById("dsUnavailableState");
            if (!panel) return;
            const s = App.state.dataSource;
            if (!s.isUnavailable) {
              panel.classList.add("hidden");
              panel.classList.remove("flex");
              return;
            }
            panel.classList.remove("hidden");
            panel.classList.add("flex");
            const text = document.getElementById("dsUnavailableText");
            if (text) {
              const name = s.fileName || s.datasetId || "本地数据源";
              text.innerText = `项目引用的数据源“${name}”${this._unavailableReasonText(s.unavailableReason)}。请重新关联原数据源，或导入包含相同字段的数据文件。`;
            }
            const retry = document.getElementById("dsRetryLocalBtn");
            if (retry) retry.classList.toggle("hidden", !(s.sourceKind === "local" && s.datasetId));
            this.refreshUnavailableUI();
          },

          refreshUnavailableUI: async function () {
            const select = document.getElementById("dsRelinkSelect");
            if (!select || !App.state.dataSource.isUnavailable) return;
            const seq = (this._relinkSeq = (this._relinkSeq || 0) + 1);
            const previous = select.value;
            let metas = [];
            try {
              metas = await App.localData.list();
            } catch (e) {
              console.warn("读取本地数据源列表失败", e);
            }
            if (seq !== this._relinkSeq || !App.state.dataSource.isUnavailable) return;
            select.innerHTML = "";
            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = metas.length ? "请选择本地数据源…" : "暂无可关联的本地数据源";
            select.appendChild(placeholder);
            metas.forEach((meta) => {
              const opt = document.createElement("option");
              opt.value = meta.id;
              opt.textContent = `${meta.name}（${Number(meta.rowCount) || 0} 行）`;
              select.appendChild(opt);
            });
            select.value = metas.some((meta) => meta.id === previous) ? previous : "";
          },

          retryUnavailableSource: async function () {
            const s = App.state.dataSource;
            if (!s.isUnavailable || s.sourceKind !== "local" || !s.datasetId) {
              Utils.toast("没有可重试的本地数据源，请重新选择数据文件", "info");
              return false;
            }
            const meta = {
              sourceKind: "local",
              datasetId: s.datasetId,
              fileName: s.fileName,
              currentSheet: s.currentSheet,
              identityField: s.identityField,
              imgDirId: s.imgDirId,
            };
            App.ui.showLoading("正在重新读取数据源...");
            const ok = await this.loadLocalDataset(s.datasetId, {
              sheet: meta.currentSheet,
              preserveIndex: true,
              fromProject: true,
            });
            App.ui.hideLoading();
            if (ok) {
              Utils.toast(`已重新关联数据源“${App.state.dataSource.fileName}”，数据预览已恢复`, "success");
              return true;
            }
            const reason = this._lastLocalLoadFailure || "missing";
            if (!App.state.dataSource.isUnavailable) this.markSourceUnavailable(meta, reason);
            else {
              App.state.dataSource.unavailableReason = reason;
              this.updateUI();
            }
            Utils.toast("重新读取数据源失败：" + this._unavailableReasonText(reason) + "。项目设计和绑定仍已保留。", "error");
            return false;
          },

          relinkLocalFromPicker: async function () {
            const select = document.getElementById("dsRelinkSelect");
            const id = select?.value || "";
            if (!id) {
              Utils.toast("请先选择一个本地数据源", "info");
              return false;
            }
            const meta = { ...App.state.dataSource };
            App.ui.showLoading("正在关联本地数据源...");
            const ok = await this.loadLocalDataset(id, { preserveIndex: true, fromProject: true });
            App.ui.hideLoading();
            if (ok) {
              Utils.toast(`已重新关联数据源“${App.state.dataSource.fileName}”，数据预览已恢复`, "success");
              return true;
            }
            const reason = this._lastLocalLoadFailure || "missing";
            if (!App.state.dataSource.isUnavailable) this.markSourceUnavailable(meta, reason);
            else this.refreshUnavailableUI();
            Utils.toast("关联数据源失败：" + this._unavailableReasonText(reason) + "。项目设计和绑定仍已保留。", "error");
            return false;
          },

          chooseReplacementSource: function () {
            return this.openFile();
          },

          // 只读取工作表首行作为字段名；旧实现会先把整张表转换为二维数组再丢弃其余行。
          _readSheetHeader: function (worksheet) {
            if (!worksheet || !worksheet["!ref"]) return null;
            try {
              const range = XLSX.utils.decode_range(worksheet["!ref"]);
              if (range.e.r < range.s.r || range.e.c < range.s.c) return null;
              const headerRows = XLSX.utils.sheet_to_json(worksheet, {
                header: 1,
                range: { s: { r: range.s.r, c: range.s.c }, e: { r: range.s.r, c: range.e.c } },
              });
              const header = Array.isArray(headerRows[0]) ? headerRows[0] : [];
              return header.map((h) => String(h || "").trim());
            } catch (error) {
              return null;
            }
          },

          processCurrentSheet: function (skipRender = false) {
            const s = App.state.dataSource;
            if (!s.isActive || !s.workbook) return;
            s.printRows = null;
            const worksheet = s.workbook.Sheets[s.currentSheet];
            const headers = this._readSheetHeader(worksheet);
            s.data = [];
            s.headers = [];
            if (headers !== null) {
              s.headers = headers;
              s.data = XLSX.utils.sheet_to_json(worksheet, {
                raw: false,
                dateNF: "yyyy-mm-dd",
                defval: "",
              });
            }

            let idx = parseInt(App.state.currentDataIndex) || 0;
            if (idx >= s.data.length) idx = 0;
            if (idx < 0) idx = 0;
            App.state.currentDataIndex = idx;
            this._invalidateVirtual();
            if (!skipRender) {
              this.renderPage(idx);
              this.updateUI();
            } else {
              this.updateUI();
            }
            App.draft.schedule();
          },

          changeSheet: function (sheetName) {
            const s = App.state.dataSource;
	            App.batch.captureActive();
	            App.batch.invalidate();
            s.currentSheet = sheetName;
            s.copyField = "";
            s.printRows = null;
            this._invalidateVirtual();
            if (s.isActive && s.workbook) {
              const worksheet = s.workbook.Sheets[sheetName];
              const headers = this._readSheetHeader(worksheet);
              s.data = [];
              s.headers = [];
              if (headers !== null) {
                s.headers = headers;
                s.data = XLSX.utils.sheet_to_json(worksheet, {
                  raw: false,
                  dateNF: "yyyy-mm-dd",
                  defval: "",
                });
              }
            }

	            App.batch.invalidate();
            this.updateUI();
            this.updateNavUI();
            if (App.state.paperType === "label" && App.state.label.mode === "preview") {
              App.label.renderPreview();
            } else {
              this.renderPage(0);
            }
            App.draft.schedule();
          },

          // ===== 虚拟页展开：按"份数字段"把每个数据行展开为 N 个页面 =====
          maxRowCopies: 999,
          maxTotalCopies: 5000,

          _getCopyField: function () {
            return App.state.dataSource.copyField || "";
          },

          _defaultCopies: function (cfg) {
            if (App.state.paperType === "label") return Math.max(1, cfg.labelQuantity || 1);
            return 1;
          },

          _rowCopies: function (row, field, defCopies) {
            if (!field) return defCopies;
            const raw = row ? row[field] : undefined;
            const rawText = String(raw === undefined || raw === null ? "" : raw).trim();
            const n = parseInt(rawText, 10);
            if (!rawText || !isFinite(n) || n <= 0) {
              this._vmFallbackRows++;
              return defCopies;
            }
            if (n > this.maxRowCopies) this._vmRowTruncated = true;
            return Math.min(n, this.maxRowCopies);
          },

          _virtualEnabled: function () {
            const s = App.state.dataSource;
            return !!(s.isActive && s.data && s.data.length > 0 && this._getCopyField());
          },

          _invalidateVirtual: function () {
            this._virtualMap = null;
            this._vmSig = null;
            this._vmTruncated = false;
            this._vmRowTruncated = false;
            this._vmFallbackRows = 0;
          },

          // 返回 [{ rowIndex, copyIndex, copies }, ...]，长度 = 展开后的总份数
          _rebuildVirtualMap: function () {
            const s = App.state.dataSource;
            const cfg = App.paper.getSettings();
            const field = this._getCopyField();
            const defCopies = this._defaultCopies(cfg);
            const sig = [field, defCopies, s.currentSheet, s.isActive ? s.data.length : 0].join("|");
            if (this._virtualMap && this._vmSig === sig) return this._virtualMap;

            this._vmSig = sig;
            const result = PaperStudioPure.buildVirtualPageMap({
              rows: s.isActive && Array.isArray(s.data) ? s.data : [],
              field,
              defaultCopies: defCopies,
              maxRowCopies: this.maxRowCopies,
              maxTotalCopies: this.maxTotalCopies,
            });
            this._vmTruncated = result.truncated;
            this._vmRowTruncated = result.rowTruncated;
            this._vmFallbackRows = result.fallbackRows;
            this._virtualMap = result.map;
            return result.map;
          },

          // 虚拟页号 -> { rowIndex(数据行), copyIndex(第几份,0基), copies(本行总份数) }
          _resolveVirtual: function (virtualIndex) {
            return PaperStudioPure.resolveVirtualPage(this._rebuildVirtualMap(), virtualIndex);
          },

          _virtualTotal: function () {
            return Math.max(1, this._rebuildVirtualMap().length);
          },

          // 页码占位符：
          //   {page}/{total} 为全局页号与实际总页数；
          //   {copy}/{copies} 为组内份数序号，始终从 1 开始且不受起始页码影响。
          _formatPageNum: function (pageConfig, vars) {
            const start = Number.isSafeInteger(pageConfig.startFrom) ? pageConfig.startFrom : 1;
            return String(pageConfig.format || "")
              .replace(/\{page\}/g, (vars.page || 0) + start)
              .replace(/\{total\}/g, vars.total || 1)
              .replace(/\{copy\}/g, (vars.copy || 0) + 1)
              .replace(/\{copies\}/g, vars.copies || 1);
          },

          // 当前页（虚拟页号）对应的份数信息，供编辑态预览使用
          _currentVirtual: function () {
            const pageIndex = App.state.currentDataIndex || 0;
            if (this._virtualEnabled()) return this._resolveVirtual(pageIndex);
            return { rowIndex: pageIndex, copyIndex: 0, copies: 1 };
          },

          // 标签预览/打印按"标签个数"展开，这里把数据行与份数展开成有序标签项，
          // 并在选择了打印记录时只保留勾选的数据行。
          getLabelItems: function () {
            const s = App.state.dataSource;
            const cfg = App.paper.getSettings();
            const perRowCopies = Math.max(1, cfg.labelQuantity || 1);
            const items = [];
            if (this._virtualEnabled()) {
              this._rebuildVirtualMap().forEach((v) => {
                items.push({ rowIndex: v.rowIndex, copyIndex: v.copyIndex, copies: v.copies });
              });
            } else {
              const hasData = s.isActive && s.data.length > 0;
              const count = hasData ? s.data.length : 1;
              for (let r = 0; r < count; r++) {
                for (let c = 0; c < perRowCopies; c++) {
                  items.push({
                    rowIndex: hasData ? r : r * perRowCopies + c,
                    copyIndex: c,
                    copies: perRowCopies,
                  });
                }
              }
            }
            const keep = this.getPrintRowSet();
            return keep ? items.filter((item) => keep.has(item.rowIndex)) : items;
          },

          _totalCopiesOf: function () {
            return Math.max(1, this.getLabelItems().length);
          },

          // ===== 打印记录选择：批量打印/导出时只输出勾选的数据行 =====
          getPrintRows: function () {
            const s = App.state.dataSource;
            if (!s.isActive || !Array.isArray(s.data) || s.data.length === 0) return null;
            if (!Array.isArray(s.printRows) || s.printRows.length === 0) return null;
            const last = s.data.length - 1;
            const rows = Array.from(new Set(s.printRows.filter((n) => Number.isInteger(n) && n >= 0 && n <= last))).sort((a, b) => a - b);
            if (rows.length === 0 || rows.length >= s.data.length) return null;
            return rows;
          },

          getPrintRowSet: function () {
            const rows = this.getPrintRows();
            return rows ? new Set(rows) : null;
          },

          setPrintRows: function (rows) {
            const s = App.state.dataSource;
            const total = Array.isArray(s.data) ? s.data.length : 0;
            if (!Array.isArray(rows) || rows.length === 0 || rows.length >= total) {
              s.printRows = null;
            } else {
              const valid = Array.from(new Set(rows.filter((n) => Number.isInteger(n) && n >= 0 && n < total))).sort((a, b) => a - b);
              s.printRows = valid.length ? valid : null;
            }
            // 记录选择本身就是输出范围：避免“仅当前页”残留导致只打印当前页
            App.state.printCurrentOnly = false;
            const currentOnly = document.getElementById("checkOnlyCurrentPage");
            if (currentOnly) currentOnly.checked = false;
            this.updateNavUI();
            this.syncPrintRowsView();
            App.draft.schedule();
          },

          // 选择记录只影响批量输出，编辑中的当前页不需要重绘；
          // 标签预览把多个记录排在一张纸上，需要重新排版。
          syncPrintRowsView: function () {
            if (App.state.paperType === "label" && App.state.label.mode === "preview") {
              App.label.renderPreview();
            }
          },

          // 批量输出实际要渲染的物理页号；null 记录选择表示全部页。
          getOutputPageIndices: function () {
            const totalPages = this.calculateTotalPages();
            const maxIndex = Math.max(0, totalPages - 1);
            const current = Math.max(0, Math.min(App.state.currentDataIndex || 0, maxIndex));
            const isLabelPreview = App.state.paperType === "label" && App.state.label.mode === "preview";
            if (App.state.printCurrentOnly) {
              if (isLabelPreview) return [Math.max(0, Math.min(App.state.label.previewPage || 0, maxIndex))];
              return [current];
            }
            const keep = this.getPrintRowSet();
            if (!keep) return Array.from({ length: totalPages }, (_, i) => i);
            if (isLabelPreview) {
              // 标签预览的页数已按所选记录重算，页号直接连续输出
              return Array.from({ length: totalPages }, (_, i) => i);
            }
            const pages = [];
            if (this._virtualEnabled()) {
              const map = this._rebuildVirtualMap();
              for (let i = 0; i < Math.min(map.length, totalPages); i++) {
                if (keep.has(map[i].rowIndex)) pages.push(i);
              }
            } else {
              for (let i = 0; i < totalPages; i++) {
                if (keep.has(i)) pages.push(i);
              }
            }
            return pages.length ? pages : [current];
          },

          _pickerRows: null,
          _pickerFilter: "",
          _pickerFilterTimer: null,

          openPrintRows: function () {
            const s = App.state.dataSource;
            if (!s.isActive || s.data.length === 0) return Utils.toast("请先导入数据文件", "error");
            // 直接复位，避免 close() 的异步 close 事件回调覆盖下面刚初始化的选择状态
            this._resetPrintRowsState();
            const picked = this.getPrintRows();
            this._pickerRows = new Set(picked || s.data.map((_, i) => i));
            this._pickerFilter = "";
            const search = document.getElementById("printRowsSearch");
            if (search) search.value = "";
            const from = document.getElementById("printRowsFrom");
            const to = document.getElementById("printRowsTo");
            if (from) from.value = 1;
            if (to) to.value = s.data.length;
            this.renderPrintRows();
            App.ui.showModal("printRowsModal");
          },

          _resetPrintRowsState: function () {
            clearTimeout(this._pickerFilterTimer);
            this._pickerFilterTimer = null;
            this._pickerRows = null;
            this._pickerFilter = "";
          },

          closePrintRows: function () {
            this._resetPrintRowsState();
            App.ui.hideModal("printRowsModal");
          },

          filterPrintRows: function (value) {
            clearTimeout(this._pickerFilterTimer);
            this._pickerFilterTimer = setTimeout(() => {
              this._pickerFilter = String(value || "").trim().toLowerCase();
              this.renderPrintRows();
            }, 150);
          },

          _printRowMatches: function (row) {
            const filter = this._pickerFilter;
            if (!filter) return true;
            const headers = App.state.dataSource.headers;
            for (let i = 0; i < headers.length; i++) {
              const header = headers[i];
              if (!header) continue;
              const value = row[header];
              if (value !== undefined && value !== null && String(value).toLowerCase().includes(filter)) return true;
            }
            return false;
          },

          _printRowCaption: function (row) {
            const headers = App.state.dataSource.headers;
            const parts = [];
            for (let i = 0; i < headers.length; i++) {
              const header = headers[i];
              if (!header) continue;
              const value = row[header];
              let text = value === undefined || value === null ? "" : String(value);
              if (!text.trim()) continue;
              if (text.length > 60) text = text.slice(0, 60) + "…";
              parts.push(`${header}：${text}`);
              if (parts.length >= 4) break;
            }
            return parts.join("　");
          },

          renderPrintRows: function () {
            const s = App.state.dataSource;
            const list = document.getElementById("printRowsList");
            if (!list || !this._pickerRows) return;
            const matched = [];
            for (let i = 0; i < s.data.length; i++) {
              if (this._printRowMatches(s.data[i])) matched.push(i);
            }
            const limit = 500;
            const frag = document.createDocumentFragment();
            const currentRow = App.dataSource._currentVirtual().rowIndex;
            matched.slice(0, limit).forEach((rowIndex) => {
              const label = document.createElement("label");
              label.className = "flex items-center gap-3 px-2 py-1.5 rounded-lg hover:bg-red-50/60 cursor-pointer border border-transparent select-none";
              const input = document.createElement("input");
              input.type = "checkbox";
              input.className = "accent-red-600 rounded scale-90 shrink-0";
              input.checked = this._pickerRows.has(rowIndex);
              input.addEventListener("change", () => {
                if (!this._pickerRows) return;
                if (input.checked) this._pickerRows.add(rowIndex);
                else this._pickerRows.delete(rowIndex);
                this.updatePrintRowsStats();
              });
              const num = document.createElement("span");
              num.className = "w-10 text-right font-mono text-[11px] text-slate-400 shrink-0";
              num.innerText = rowIndex + 1;
              const caption = document.createElement("span");
              caption.className = "truncate text-xs text-slate-600 flex-1";
              caption.innerText = this._printRowCaption(s.data[rowIndex]) || "（空行）";
              label.append(input, num, caption);
              if (rowIndex === currentRow) {
                const tag = document.createElement("span");
                tag.className = "text-[10px] text-red-500 bg-red-50 border border-red-100 rounded px-1.5 py-0.5 shrink-0";
                tag.innerText = "当前页";
                label.appendChild(tag);
              }
              frag.appendChild(label);
            });
            list.innerHTML = "";
            if (matched.length === 0) {
              const empty = document.createElement("div");
              empty.className = "py-10 text-center text-xs text-slate-400";
              empty.innerText = "没有匹配的记录";
              list.appendChild(empty);
            } else {
              list.appendChild(frag);
              if (matched.length > limit) {
                const note = document.createElement("div");
                note.className = "py-3 text-center text-[11px] text-slate-400";
                note.innerText = `仅显示前 ${limit} 条匹配记录，可用搜索或“快速范围”定位其它行。`;
                list.appendChild(note);
              }
            }
            this.updatePrintRowsStats();
          },

          updatePrintRowsStats: function () {
            const stats = document.getElementById("printRowsStats");
            if (!stats || !this._pickerRows) return;
            const total = App.state.dataSource.data.length;
            const count = this._pickerRows.size;
            stats.innerText = `已选 ${count} / 共 ${total} 条`;
            stats.classList.toggle("text-slate-500", count === total);
            stats.classList.toggle("text-red-600", count !== total);
            stats.classList.toggle("font-bold", count !== total);
          },

          pickAllPrintRows: function (checked) {
            if (!this._pickerRows) return;
            const s = App.state.dataSource;
            if (!checked) {
              this._pickerRows.clear();
            } else {
              for (let i = 0; i < s.data.length; i++) {
                if (this._printRowMatches(s.data[i])) this._pickerRows.add(i);
              }
            }
            this.renderPrintRows();
          },

          invertPrintRows: function () {
            if (!this._pickerRows) return;
            const s = App.state.dataSource;
            for (let i = 0; i < s.data.length; i++) {
              if (!this._printRowMatches(s.data[i])) continue;
              if (this._pickerRows.has(i)) this._pickerRows.delete(i);
              else this._pickerRows.add(i);
            }
            this.renderPrintRows();
          },

          pickRangePrintRows: function () {
            if (!this._pickerRows) return;
            const total = App.state.dataSource.data.length;
            let from = parseInt(document.getElementById("printRowsFrom")?.value, 10);
            let to = parseInt(document.getElementById("printRowsTo")?.value, 10);
            if (!Number.isFinite(from)) from = 1;
            if (!Number.isFinite(to)) to = total;
            from = Math.max(1, Math.min(from, total));
            to = Math.max(1, Math.min(to, total));
            if (from > to) [from, to] = [to, from];
            let added = 0;
            for (let i = from - 1; i <= to - 1; i++) {
              if (!this._pickerRows.has(i)) {
                this._pickerRows.add(i);
                added++;
              }
            }
            this.renderPrintRows();
            Utils.toast(added > 0 ? `已加入第 ${from}–${to} 条` : `第 ${from}–${to} 条已在选择中`, "info");
          },

          applyPrintRows: function () {
            if (!this._pickerRows || this._pickerRows.size === 0) return Utils.toast("请至少勾选一条记录", "error");
            const total = App.state.dataSource.data.length;
            const all = this._pickerRows.size >= total;
            const rows = all ? null : Array.from(this._pickerRows).sort((a, b) => a - b);
            this.setPrintRows(rows);
            this.closePrintRows();
            Utils.toast(all ? "已恢复打印全部记录" : `已选 ${rows.length} 条记录，打印 / 导出时只输出这些行`);
          },

          resetPrintRows: function () {
            this.closePrintRows();
            if (!App.state.dataSource.printRows) {
              this.updateNavUI();
              return;
            }
            App.state.dataSource.printRows = null;
            this.updateNavUI();
            this.syncPrintRowsView();
            App.draft.schedule();
            Utils.toast("已恢复打印全部记录");
          },

          calculateTotalPages: function () {
            const s = App.state.dataSource;
            const cfg = App.paper.getSettings();
            const canvasState = this.getCanvasState();
            if (App.state.paperType === "label" && App.state.label.mode === "preview") {
              const totalItems = this._totalCopiesOf();
              const itemsPerPage = Math.max(1, cfg.labelCols * cfg.labelRows);
              return Math.max(1, Math.ceil(totalItems / itemsPerPage));
            }
            // 数据集缺失时不能把页面数当成 1 行空数据，也不触碰实例中的已有覆盖。
            if (s.isUnavailable) return 1;
            if (this._virtualEnabled()) {
              return this._virtualTotal();
            }
            // 历史记录恢复的冻结数据没有 workbook，直接按冻结行数计页
            if (s.isActive && s.frozen && Array.isArray(s.data) && s.data.length > 0) return s.data.length;
	            if (App.batch.state.templateData && !(App.state.paperType === "label" && App.state.label.mode === "design")) {
	              if (s.isActive && s.data.length > 0) return s.data.length;
	              const templateSerialCount = (App.batch.state.templateData.objects || []).reduce(
	                (max, obj) => Math.max(max, obj.isSerialNumber ? Number(obj.serialConfig?.generateCount) || 1 : 1),
	                1,
	              );
	              const effectiveSerialCount = App.batch.getEffectiveSerialCount?.() || templateSerialCount;
	              if (effectiveSerialCount > 1) return effectiveSerialCount;
	            }

            if (s.isActive && canvasState.hasBinding && s.workbook) {
              const objs = App.canvas.getObjects();
              let boundSheetName = null;
              const findBoundSheet = (target) => {
                if (target.dataBinding && target.dataBinding.type === "variable" && target.dataBinding.sheet) {
                  return target.dataBinding.sheet;
                }
                if (target.isTable && target.tableData && target.tableData.cells) {
                  for (let r of target.tableData.cells) {
                    for (let c of r) {
                      if (c.dataBinding && c.dataBinding.type === "variable" && c.dataBinding.sheet) return c.dataBinding.sheet;
                    }
                  }
                }
                return null;
              };
              for (const o of objs) {
                boundSheetName = findBoundSheet(o);
                if (boundSheetName) break;
              }

              if (boundSheetName && s.workbook.Sheets[boundSheetName]) {
                if (!this._sheetCache) this._sheetCache = {};
                if (!this._sheetCache[boundSheetName]) {
                  this._sheetCache[boundSheetName] = XLSX.utils.sheet_to_json(s.workbook.Sheets[boundSheetName]);
                }
                const len = this._sheetCache[boundSheetName].length;
                if (len > 0) return len;
              }

              if (s.data.length > 0) return s.data.length;
            }

            if (App.state.paperType === "label" && App.state.label.mode === "design") return 1;
            if (canvasState.maxSerialCount > 1) return canvasState.maxSerialCount;
            return 1;
          },

          close: async function (opts = {}) {
            const isCurrent = typeof opts.isCurrent === "function" ? opts.isCurrent : () => true;
            if (!isCurrent()) return false;
	            if (!opts.preserveBatch) {
	              await App.batch.deactivate({ isCurrent });
                if (!isCurrent()) return false;
	              App.batch.reset();
	            }
            if (!isCurrent()) return false;
            this.closePrintRows();
            const copyField = opts.preserveCopyField ? App.state.dataSource.copyField || "" : "";
            App.state.dataSource = {
              fileHandle: null,
              fileHandleId: null,
              sourceKind: "",
              datasetId: "",
              fileName: "",
              workbook: null,
              sheetNames: [],
              currentSheet: "",
              data: [],
              headers: [],
              isActive: false,
              copyField,
              printRows: null,
	              identityField: opts.preserveBatch ? App.batch.state.identity.field || "" : "",
              isUnavailable: false,
              unavailableReason: "",
            };
            this._invalidateVirtual();
            this.updateUI();
	            if (!opts.preserveBatch) await this.renderPage(0, { isCurrent });
            if (!isCurrent()) return false;
            this.updateNavUI();
            return true;
          },

          updateUI: function () {
            const s = App.state.dataSource;
            const noData = document.getElementById("noDataState");
            const loaded = document.getElementById("dataLoadedState");
            const fileNameEl = document.getElementById("dsFileName");
            const sheetSel = document.getElementById("dsSheetSelect");
            const rowCount = document.getElementById("dsRowCount");
            const fieldList = document.getElementById("dsFieldList");
            const warning = document.getElementById("dsMissingWarning");
            if (s.isUnavailable) {
              noData.classList.add("hidden");
              loaded.classList.add("hidden");
              loaded.classList.remove("flex");
              if (warning) warning.classList.add("hidden");
              this.updateUnavailableUI();
              return;
            }
            this.updateUnavailableUI();
            if (!s.isActive) {
              noData.classList.remove("hidden");
              loaded.classList.add("hidden");
              loaded.classList.remove("flex");
              if (warning) warning.classList.add("hidden");
              return;
            }

            noData.classList.add("hidden");
            loaded.classList.remove("hidden");
            loaded.classList.add("flex");
            const isLocalSource = s.sourceKind === "local";
            const sourceIcon = document.getElementById("dsSourceIcon");
            if (sourceIcon) {
              sourceIcon.className = isLocalSource
                ? "ph ph-database text-blue-600 text-lg shrink-0"
                : "ph ph-file-xls text-green-600 text-lg shrink-0";
            }
            const excelActions = document.getElementById("dsExcelActions");
            const localEditBtn = document.getElementById("dsLocalEditBtn");
            if (excelActions) excelActions.classList.toggle("hidden", isLocalSource);
            if (localEditBtn) {
              localEditBtn.classList.toggle("hidden", !isLocalSource);
              localEditBtn.classList.toggle("flex", isLocalSource);
            }
            fileNameEl.innerText = s.fileName;
            sheetSel.innerHTML = "";
            s.sheetNames.forEach((name) => {
              const opt = document.createElement("option");
              opt.value = name;
              opt.innerText = name;
              if (name === s.currentSheet) opt.selected = true;
              sheetSel.appendChild(opt);
            });
            const copySel = document.getElementById("dsCopyField");
            if (copySel) {
              const prev = s.copyField || "";
              copySel.innerHTML = "";
              const emptyOpt = document.createElement("option");
              emptyOpt.value = "";
              emptyOpt.innerText = "不启用（每条 1 份）";
              copySel.appendChild(emptyOpt);
              s.headers.forEach((h) => {
                if (!h) return;
                const opt = document.createElement("option");
                opt.value = h;
                opt.innerText = h;
                copySel.appendChild(opt);
              });
              copySel.value = s.headers.indexOf(prev) >= 0 ? prev : "";
              s.copyField = copySel.value;
            }

	            const identitySel = document.getElementById("dsIdentityField");
	            if (identitySel) {
	              const prevIdentity = s.identityField || App.batch.state.identity.field || "";
	              identitySel.innerHTML = "";
	              const emptyIdentity = document.createElement("option");
	              emptyIdentity.value = "";
	              emptyIdentity.innerText = "不启用（按行位置匹配）";
	              identitySel.appendChild(emptyIdentity);
	              s.headers.forEach((h) => {
	                if (!h) return;
	                const opt = document.createElement("option");
	                opt.value = h;
	                opt.innerText = h;
	                identitySel.appendChild(opt);
	              });
	              identitySel.value = s.headers.indexOf(prevIdentity) >= 0 ? prevIdentity : "";
	              s.identityField = identitySel.value;
	            }

            let copiesText = "";
            if (s.copyField && s.data.length > 0) {
              const total = this._rebuildVirtualMap().length;
              copiesText = ` · ${total} 份`;
              const notes = [];
              if (this._vmRowTruncated) notes.push("单行已限幅");
              if (this._vmTruncated) notes.push("总份数已限幅");
              if (this._vmFallbackRows > 0) notes.push(`${this._vmFallbackRows} 行异常已回退`);
              if (notes.length > 0) copiesText += ` (${notes.join("，")})`;
            }
            rowCount.innerText = `${s.data.length} 条数据${copiesText}`;
            if (App.ui && App.ui.updateOperationState) App.ui.updateOperationState();
            fieldList.innerHTML = "";
            if (s.headers.length === 0) {
              fieldList.innerHTML = '<li class="text-center text-gray-400 py-4 text-xs">暂无字段</li>';
            } else {
              s.headers.forEach((h) => {
                const li = document.createElement("li");
                li.className = "text-xs bg-white border border-gray-200 rounded px-2 py-1.5 text-slate-600 font-mono flex items-center gap-2";
                const icon = document.createElement("i");
                icon.className = "ph ph-brackets-curly text-slate-300";
                li.append(icon, document.createTextNode(` ${h}`));
                li.draggable = true;
                li.dataset.field = h;
                li.dataset.sheet = s.currentSheet;
                fieldList.appendChild(li);
              });
            }
            this.updateMissingBindingsWarning();
          },

          updateMissingBindingsWarning: function () {
            const warning = document.getElementById("dsMissingWarning");
            if (!warning) return;
            const s = App.state.dataSource;
            if (!s.isActive || !s.workbook) {
              warning.classList.add("hidden");
              warning.textContent = "";
              return;
            }
            const validBySheet = new Map();
            const headersFor = (sheet) => {
              if (validBySheet.has(sheet)) return validBySheet.get(sheet);
              let headers = [];
              if (sheet === s.currentSheet) {
                headers = s.headers || [];
              } else {
                const ws = s.workbook.Sheets?.[sheet];
                if (ws) {
                  try {
                    const first = XLSX.utils.sheet_to_json(ws, { header: 1 })[0] || [];
                    headers = first.map((h) => String(h === undefined || h === null ? "" : h).trim());
                  } catch (e) {}
                }
              }
              const set = new Set(headers.filter(Boolean));
              validBySheet.set(sheet, set);
              return set;
            };
            const missing = [];
            const seen = new Set();
            const checkBinding = (binding) => {
              if (!binding || binding.type !== "variable" || !binding.field) return;
              const sheet = binding.sheet || s.currentSheet || "";
              if (!s.sheetNames.includes(sheet) || !headersFor(sheet).has(binding.field)) {
                const key = `${sheet}\u0000${binding.field}`;
                if (seen.has(key)) return;
                seen.add(key);
                missing.push(sheet ? `${sheet} / ${binding.field}` : binding.field);
              }
            };
            (App.canvas.getObjects() || []).forEach((obj) => {
              checkBinding(obj.dataBinding);
              if (obj.isTable && obj.tableData && Array.isArray(obj.tableData.cells)) {
                obj.tableData.cells.flat().forEach((cell) => checkBinding(cell && cell.dataBinding));
              }
            });
            if (!missing.length) {
              warning.classList.add("hidden");
              warning.textContent = "";
              return;
            }
            const preview = missing.slice(0, 4).join("、");
            warning.textContent = `当前数据源缺少这些绑定：${preview}${missing.length > 4 ? ` 等 ${missing.length} 项` : ""}。预览和打印时对应内容为空。`;
            warning.classList.remove("hidden");
          },

          setCopyField: async function (value) {
            const s = App.state.dataSource;
	            App.batch.captureActive();
	            App.batch.invalidate();
            s.copyField = value || "";
            this._invalidateVirtual();
            App.state.currentDataIndex = 0;
            this.updateUI();
            this.updateNavUI();
            if (App.state.paperType === "label" && App.state.label.mode === "preview") {
              await App.label.renderPreview();
            } else {
              await this.renderPage(0);
            }
            const notices = [];
            if (this._vmRowTruncated) notices.push(`单行份数超过上限 ${this.maxRowCopies}，已按上限处理`);
            if (this._vmTruncated) notices.push(`总份数超过上限 ${this.maxTotalCopies}，已按上限处理`);
            if (this._vmFallbackRows > 0) notices.push(`${this._vmFallbackRows} 行份数无效，已按默认份数处理`);
            if (notices.length > 0) Utils.toast(notices.join("；"), "info");
            App.draft.schedule();
          },

	          setIdentityField: function (value) {
	            const s = App.state.dataSource;
	            App.batch.captureActive();
	            s.identityField = value || "";
	            App.batch.state.identity = { sheet: s.currentSheet || "", field: s.identityField };
	            App.batch.migrateRecordKeys();
	            App.batch.invalidate();
	            if (App.state.paperType === "label" && App.state.label.mode === "preview") {
	              App.label.renderPreview();
	            } else {
	              this.renderPage(App.state.currentDataIndex || 0);
	            }
	            if (App.batch._identityFallback && s.identityField) {
	              Utils.toast("所选字段存在空值或重复值，当前按行位置匹配", "info");
	            }
	            App.draft.schedule();
	          },

          batchUpdateBinding: function () {
            const s = App.state.dataSource;
            if (!s.isActive || !s.currentSheet) return Utils.toast("请先加载数据源", "error");
            const targetSheet = s.currentSheet;
            const validFields = s.headers;
            if (!validFields || validFields.length === 0) return Utils.toast("目标工作表为空或无字段", "error");
            let count = 0;
            const tryUpdate = (binding) => {
              if (binding && binding.type === "variable") {
                if (validFields.includes(binding.field)) {
                  if (binding.sheet !== targetSheet) {
                    binding.sheet = targetSheet;
                    return true;
                  }
                }
              }
              return false;
            };
            if (App.state.paperType === "label" && App.state.label.mode === "preview") {
              const designJSON = App.state.label.designContent;
              if (!designJSON || !designJSON.objects) return;
              designJSON.objects.forEach((obj) => {
                if (tryUpdate(obj.dataBinding)) count++;
                if (obj.isTable && obj.tableData && obj.tableData.cells) {
                  obj.tableData.cells.flat().forEach((cell) => {
                    if (tryUpdate(cell.dataBinding)) count++;
                  });
                }
              });
              if (count > 0) {
	                App.batch.state.templateData = App.batch._clone(designJSON);
	                App.batch.state.templateRevision = Math.max(1, (App.batch.state.templateRevision || 0) + 1);
                App.label.renderPreview();
                Utils.toast(`已更新${count}个字段`);
              } else {
                Utils.toast("未找到可匹配字段或无需更新", "info");
              }
              return;
            }

            const objs = App.canvas.getObjects();
            objs.forEach((obj) => {
              let updated = false;
              if (tryUpdate(obj.dataBinding)) {
                updated = true;
              }

              if (obj.isTable && obj.tableData && obj.tableData.cells) {
                obj.tableData.cells.flat().forEach((cell) => {
                  if (tryUpdate(cell.dataBinding)) updated = true;
                });
                if (updated) {
                  App.tableEditor._replaceTableOnCanvas(obj, obj.tableData);
                  updated = false;
                  count++;
                }
              }

              if (updated) count++;
            });
            if (count > 0) {
	              App.batch.invalidate();
              this.refreshBindingState();
              App.ui.updateInspector();
              App.history.saveState();
              Utils.toast(`已更新 ${count} 个字段`);
            } else {
              Utils.toast("未找到可匹配字段或无需更新", "info");
            }
          },

          // 串行执行页面渲染，并只让最新请求写入；快速切页时旧请求若尚未开始则直接跳过。
          renderPage: async function (pageIndex, opts = {}) {
            const externalGuard = typeof opts.isCurrent === "function" ? opts.isCurrent : () => true;
            if (!opts._fromNav) {
              this._pendingNavIndex = null;
              this._navSeq++;
            }
            const requestId = ++this._renderRequestSeq;
            const previous = this._renderQueue;
            let release = null;
            const hold = new Promise((resolve) => {
              release = resolve;
            });
            this._renderQueue = previous.catch(() => {}).then(() => hold);
            await previous.catch(() => {});
            const isCurrent = () => requestId === this._renderRequestSeq && externalGuard();
            try {
              if (!isCurrent()) return false;
              const nextOpts = { ...opts, isCurrent };
              delete nextOpts._fromNav;
              return await this._renderPageNow(pageIndex, nextOpts);
            } finally {
              if (release) release();
            }
          },

          _renderPageNow: async function (pageIndex, opts = {}) {
            const isCurrent = typeof opts.isCurrent === "function" ? opts.isCurrent : () => true;
            if (!isCurrent()) return false;
            const s = App.state.dataSource;
            if (App.state.paperType === "label" && App.state.label.mode === "preview") return false;
            // 缺失数据源时保留画布上已恢复的预览、绑定和可编辑状态，等待重新关联。
            if (s.isUnavailable) {
              this.updateNavUI();
              return false;
            }
            const max = this.calculateTotalPages();
            pageIndex = Math.max(0, Math.min(pageIndex, max - 1));
            if (max === 0) pageIndex = 0;
	            // 虚拟页展开：同一数据行的 N 份共用行数据，仅份数序号不同
            const virt = this._virtualEnabled() ? this._resolveVirtual(pageIndex) : { rowIndex: pageIndex, copyIndex: 0, copies: 1 };
            const rowIndex = virt.rowIndex;
            // processCurrentSheet 已生成当前表的行对象；直接复用，避免 renderPage 再整表转换一次。
            if (s.isActive && s.currentSheet && Array.isArray(s.data)) {
              if (!this._sheetCache) this._sheetCache = {};
              this._sheetCache[s.currentSheet] = s.data;
            }
            if (!this._sheetCache) this._sheetCache = {};
            if (s.isActive && s.workbook) {
              const objs = App.canvas.getObjects();
              const sheetsToCache = new Set();
              objs.forEach((obj) => {
                if (obj.dataBinding?.type === "variable" && obj.dataBinding.sheet) {
                  sheetsToCache.add(obj.dataBinding.sheet);
                }
                if (obj.isTable && obj.tableData?.cells) {
                  obj.tableData.cells.flat().forEach((cell) => {
                    if (cell.dataBinding?.type === "variable" && cell.dataBinding.sheet) {
                      sheetsToCache.add(cell.dataBinding.sheet);
                    }
                  });
                }
              });
              sheetsToCache.forEach((sheetName) => {
                if (!this._sheetCache[sheetName]) {
                  const ws = s.workbook.Sheets[sheetName];
                  if (ws) {
                    this._sheetCache[sheetName] = XLSX.utils.sheet_to_json(ws, {
                      raw: false,
                      dateNF: "yyyy-mm-dd",
                      defval: "",
                    });
                  }
                }
              });
            }

            if (await App.batch.activatePage(pageIndex, { totalPages: max, isCurrent })) {
              if (!isCurrent()) return false;
              // 批量模式下实例已切换，但绑定元素仍需按最新数据源刷新（单独改过内容的除外）
              await this._applyRowContent({ rowIndex, pageIndex, totalPages: max, virt, respectOverrides: true, isCurrent });
              if (!isCurrent()) return false;
              App.canvas.requestRenderAll();
              this.updateNavUI();
              return true;
            }
            if (!isCurrent()) return false;
            App.state.currentDataIndex = pageIndex;
            await this._applyRowContent({ rowIndex, pageIndex, totalPages: max, virt, respectOverrides: false, isCurrent });
            if (!isCurrent()) return false;
            App.canvas.requestRenderAll();
            this.updateNavUI();
            return true;
          },

          // 把画布上的动态元素同步到当前数据行的最新取值
          _applyRowContent: async function (opts) {
            const isCurrent = typeof opts?.isCurrent === "function" ? opts.isCurrent : () => true;
            if (!isCurrent()) return false;
            const rowIndex = opts?.rowIndex || 0;
            const pageIndex = opts?.pageIndex || 0;
            const totalPages = opts?.totalPages || 1;
            const virt = opts?.virt || { copyIndex: 0, copies: 1 };
            const respectOverrides = !!opts?.respectOverrides;
            const updateTasks = [];
            const objs = App.canvas.getObjects();
            // 按数据源刷新不该进入撤销栈，也不该被当作本期编辑采集进实例覆盖
            const wasLocked = App.history.locked;
            App.history.locked = true;
            try {
              for (const obj of objs) {
                if (obj.type === "image" && obj.dataBinding && obj.dataBinding.type === "variable") {
                  const originalSheet = obj.dataBinding.sheet;
                  const filename = this._getBoundValue(obj, rowIndex);
                  if (obj.dataBinding.sheet !== originalSheet) {
                    obj.dataBinding.sheet = originalSheet;
                  }

                  if (obj._lastRenderedFile !== filename || !obj._imgLoaded) {
                    updateTasks.push(this._updateImageAsync(obj, filename));
                  }
                  continue;
                }

                if (obj.isTable && obj.tableData) {
                  this._updateTableData(obj, rowIndex, respectOverrides ? App.batch.cellOverridesOf(obj) : null);
                  continue;
                }

                // 单独改过内容的元素保留用户填写的值，不跟随数据源刷新
                if (respectOverrides && App.batch.isContentLocked(obj)) continue;

                let newRaw = null;
                let hasNewData = false;
                if (obj.isDynamicPageNum && obj.pageConfig) {
                  newRaw = this._formatPageNum(obj.pageConfig, {
                    page: pageIndex,
                    total: totalPages || 1,
                    copy: virt.copyIndex,
                    copies: virt.copies,
                  });
                  hasNewData = true;
                } else if (obj.isSerialNumber && obj.serialConfig) {
                  newRaw = App.tools._formatSerialNumber(obj.serialConfig, rowIndex, App.tools._getLabelSerialRenderContext());
                  hasNewData = true;
                } else if (obj.isDynamicDate && obj.dateConfig) {
                  newRaw = Utils.formatDate(new Date(), null, obj.dateConfig);
                  hasNewData = true;
                } else if (obj.dataBinding?.type === "variable") {
                  const val = this._getBoundValue(obj, rowIndex);
                  if (val !== null) {
                    newRaw = String(val);
                    hasNewData = true;
                  }
                }

                if (hasNewData) {
                  obj.rawContent = newRaw;
                  const task = App.content.render(obj);
                  if (task instanceof Promise) {
                    updateTasks.push(task);
                  }
                } else if (obj.syncMode === "ref") {
                  App.content.render(obj);
                }
              }

              if (updateTasks.length > 0) {
                await Promise.all(updateTasks);
              }
              return isCurrent();
            } finally {
              App.history.locked = wasLocked;
            }
          },

          _getBoundValue: function (obj, pageIndex) {
            const binding = obj.dataBinding;
            if (!binding || binding.type !== "variable" || !binding.field) return null;
            const s = App.state.dataSource;
            const targetSheet = binding.sheet || s.currentSheet;
            if (!this._sheetCache[targetSheet]) {
              const ws = s.workbook?.Sheets[targetSheet];
              if (ws) {
                this._sheetCache[targetSheet] = XLSX.utils.sheet_to_json(ws, {
                  raw: false,
                  dateNF: "yyyy-mm-dd",
                  defval: "",
                });
              } else {
                return null;
              }
            }

            const rowData = this._sheetCache[targetSheet][pageIndex];
            if (!rowData) return "";
            const val = rowData[binding.field];
            return val !== undefined && val !== null ? String(val) : "";
          },

          _updateTableData: function (tableObj, pageIndex, skipCells) {
            if (!tableObj.tableData || !tableObj.tableData.cells) return false;
            let tableChanged = false;
            tableObj.tableData.cells.forEach((row, rowIndex) => {
              row.forEach((cell, colIndex) => {
                // 被单独改过的单元格保留用户内容
                if (skipCells && skipCells.has(`${rowIndex}:${colIndex}`)) return;
                const mockObj = { dataBinding: cell.dataBinding };
                const val = this._getBoundValue(mockObj, pageIndex);
                if (val !== null) {
                  if (cell.text !== val) {
                    cell.text = val;
                    tableChanged = true;
                  }
                }
                if (cell.syncMode === "ref" && cell.refId) {
                  const refVal = App.content.getSharedValue(cell.refId);
                  if (refVal !== undefined && cell.text !== refVal) {
                    cell.text = refVal;
                    tableChanged = true;
                  }
                }
              });
            });
            if (tableChanged) {
              App.tableEditor._replaceTableOnCanvas(tableObj, tableObj.tableData);
            }

            return tableChanged;
          },
          _updateImageAsync: async function (obj, filename) {
            obj._lastRenderedFile = filename;
            obj._imgLoaded = true;
            let blobUrl = null;
            let loadFailure = null;
            const previousBlobUrl = obj.__activeBlobUrl || null;
            const noticeKey = "image:" + (obj.id || obj.templateObjectId || obj.batchInstanceId || "object") + ":" + (filename || "unbound");
            if (filename && obj.imgDirId) {
              try {
                const blob = await this.getImageBlob(filename, obj.imgDirId);
                if (blob) {
                  blobUrl = URL.createObjectURL(blob);
                } else {
                  loadFailure = "missing-or-unreadable";
                }
              } catch (e) {
                console.warn("Load img failed", e);
                loadFailure = "read-error";
              }
            } else {
              loadFailure = filename ? "missing-directory" : "missing-filename";
            }

            if (!blobUrl) {
              const errSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100" fill="#f3f4f6">
                            <rect width="100" height="100" fill="#f3f4f6" stroke="#d1d5db" stroke-width="2"/>
                            <text x="50" y="50" font-family="sans-serif" font-size="10" fill="#9ca3af" text-anchor="middle">加载失败</text>
                            <text x="50" y="62" font-family="sans-serif" font-size="10" fill="#9ca3af" text-anchor="middle">${filename || "未找到绑定字段"}</text></svg>`;
              blobUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(errSvg);
              if (App.ui && App.ui.setNotice) {
                if (obj.__imageNoticeKey && obj.__imageNoticeKey !== noticeKey && App.ui.clearNotice) {
                  App.ui.clearNotice(obj.__imageNoticeKey);
                }
                const reasonText = filename
                  ? loadFailure === "missing-directory"
                    ? "图片目录未关联"
                    : loadFailure === "read-error"
                      ? "读取图片时发生错误"
                      : "在图片目录中找不到该文件或格式无法识别"
                  : "数据行未提供可用的图片文件名";
                App.ui.setNotice(noticeKey, {
                  level: "warning",
                  text: `图片“${filename || "未绑定字段"}”加载失败：${reasonText}。当前已显示占位图，可重新选择图片。`,
                  actions: [
                    {
                      label: "重新选择图片",
                      primary: true,
                      onClick: () => {
                        if (App.canvas && obj) {
                          App.canvas.setActiveObject(obj);
                          App.canvas.requestRenderAll();
                          if (App.ui && App.ui.updateInspector) App.ui.updateInspector();
                        }
                        const input = document.getElementById("imgReplaceInput");
                        if (input) input.click();
                      },
                    },
                  ],
                });
                obj.__imageNoticeKey = noticeKey;
              }
            } else {
              if (obj.__imageNoticeKey && App.ui && App.ui.clearNotice) App.ui.clearNotice(obj.__imageNoticeKey);
              obj.__imageNoticeKey = "";
            }

            return new Promise((resolve) => {
              const targetVisualWidth = obj.getScaledWidth();
              const { left, top, angle, originX, originY } = obj;
              obj.setSrc(blobUrl, (newImg) => {
                obj.__activeBlobUrl = blobUrl.startsWith("blob:") ? blobUrl : null;
                try {
                  newImg.set({
                    left,
                    top,
                    angle,
                    originX,
                    originY,
                  });
                  if (newImg.width > 0) {
                    const newScale = targetVisualWidth / newImg.width;
                    newImg.scaleX = newScale;
                    newImg.scaleY = newScale;
                  }
                } finally {
                  if (previousBlobUrl && previousBlobUrl !== blobUrl) {
                    URL.revokeObjectURL(previousBlobUrl);
                  }
                  resolve();
                }
              });
            });
          },
          _updateBarcodeAsync: async function (obj) {
            try {
              const newObj = await App.barcode.createOrUpdate(obj, obj.barcodeConfig);
              App.ui._replaceObject(obj, newObj);
            } catch (err) {
              console.warn("VDP Barcode Update Failed:", err);
            }
          },

          nav: async function (action, val) {
            if (App.ui && typeof App.ui.isInteractionBusy === "function" && App.ui.isInteractionBusy()) {
              App.ui.notifyInteractionBusy();
              return false;
            }
            const isLabelPreview = App.state.paperType === "label" && App.state.label.mode === "preview";
            if (isLabelPreview) {
              const cfg = App.paper.getSettings();
              const totalCount = this._totalCopiesOf();
              const itemsPerPage = Math.max(1, cfg.labelCols * cfg.labelRows);
              const maxPages = Math.max(1, Math.ceil(totalCount / itemsPerPage));
              let current = App.state.label.previewPage || 0;
              let next = current;
              switch (action) {
                case "first":
                  next = 0;
                  break;
                case "prev":
                  next = current - 1;
                  break;
                case "next":
                  next = current + 1;
                  break;
                case "last":
                  next = maxPages - 1;
                  break;
                case "goto":
                  next = parseInt(val) - 1;
                  break;
              }

              App.state.label.previewPage = Math.max(0, Math.min(next, maxPages - 1));
              await App.label.renderPreview();
              return true;
            }

            const max = this.calculateTotalPages();
            // 连续点击上一页/下一页时基于尚未落盘的导航目标继续累加，避免多次点击都落在同一页。
            const current = Number.isInteger(this._pendingNavIndex) ? this._pendingNavIndex : App.state.currentDataIndex;
            let next = current;
            switch (action) {
              case "first":
                next = 0;
                break;
              case "prev":
                next = current - 1;
                break;
              case "next":
                next = current + 1;
                break;
              case "last":
                next = max - 1;
                break;
              case "goto":
                next = parseInt(val) - 1;
                break;
            }
            const target = Number.isFinite(next) ? Math.max(0, Math.min(next, Math.max(0, max - 1))) : current;
            this._pendingNavIndex = target;
            const navSeq = ++this._navSeq;
            try {
              return await this.renderPage(target, { _fromNav: true });
            } finally {
              if (navSeq === this._navSeq && this._pendingNavIndex === target) this._pendingNavIndex = null;
            }
          },

          updateNavUI: function () {
            const max = this.calculateTotalPages();
            const isLabelPreview = App.state.paperType === "label" && App.state.label.mode === "preview";
            let current = App.state.currentDataIndex;
            if (isLabelPreview) {
              // 标签预览以纸页为导航单位，过滤记录后不要改写当前数据行
              App.state.label.previewPage = Math.max(0, Math.min(App.state.label.previewPage || 0, max - 1));
            } else {
              if (current >= max) {
                current = max - 1;
                App.state.currentDataIndex = current;
              }
              if (current < 0) current = 0;
            }
            const navBar = document.getElementById("dataNavBar");
            const input = document.getElementById("vdpIndexInput");
            const total = document.getElementById("vdpTotal");
            if (max > 1) {
              navBar.classList.remove("hidden");
              if (isLabelPreview) {
                input.value = (App.state.label.previewPage || 0) + 1;
              } else {
                input.value = current + 1;
              }
              total.innerText = max;
            } else {
              navBar.classList.add("hidden");
            }

            const ds = App.state.dataSource;
            const rowsBtn = document.getElementById("printRowsBtn");
            const rowsClear = document.getElementById("printRowsClearBtn");
            const rowsLabel = document.getElementById("printRowsBtnLabel");
            const showRowsBtn = ds.isActive && Array.isArray(ds.data) && ds.data.length > 1;
            const selectedRows = this.getPrintRows();
            if (rowsBtn) {
              rowsBtn.classList.toggle("hidden", !showRowsBtn);
              rowsBtn.classList.toggle("flex", showRowsBtn);
              ["border-slate-200", "bg-white", "text-slate-600"].forEach((cls) => rowsBtn.classList.toggle(cls, !selectedRows));
              ["border-red-200", "bg-red-50", "text-red-600"].forEach((cls) => rowsBtn.classList.toggle(cls, !!selectedRows));
              rowsBtn.title = selectedRows ? `当前只输出已选的 ${selectedRows.length} 条记录，点击修改` : "选择要批量打印 / 导出的数据记录（行）";
            }
            if (rowsLabel) rowsLabel.innerText = selectedRows ? `已选 ${selectedRows.length} 条` : "全部记录";
            if (rowsClear) rowsClear.classList.toggle("hidden", !selectedRows);
	            App.ui.updateQuickSerialCount();
	            App.batch.updateUI();
          },

          refreshBindingState: function () {
            this._sheetCache = {};
            this.renderPage(App.state.currentDataIndex);
            this.updateMissingBindingsWarning();
          },

          initAutoRefresh: function () {
            const check = Utils.throttle(() => this.checkFileUpdate(), 1000);
            window.addEventListener("focus", check);
            document.addEventListener("visibilitychange", () => {
              if (document.visibilityState === "visible") check();
            });
          },

          checkFileUpdate: async function () {
            const s = App.state.dataSource;
            if (!s.isActive || !s.fileHandle || !s.workbook) return;
            try {
              const perm = await s.fileHandle.queryPermission({
                mode: "read",
              });
              if (perm !== "granted") return;
              const file = await s.fileHandle.getFile();
              if (file.lastModified > s.lastModified + 1000) {
                Utils.toast("数据源已更新！");
                await this.loadFromHandle(s.fileHandle, s.fileHandleId);
              }
            } catch (e) {}
          },

          syncFromProject: async function (meta, opts = {}) {
            const isCurrent = typeof opts.isCurrent === "function"
              ? opts.isCurrent
              : typeof meta?.__loadGuard === "function"
                ? meta.__loadGuard
                : () => true;
            if (!isCurrent()) return false;
            if (meta && meta.sourceKind === "local" && meta.datasetId) {
              App.state.dataSource.currentSheet = meta.currentSheet || "";
              let loaded = false;
              try {
                loaded = await this.loadLocalDataset(meta.datasetId, {
                  sheet: meta.currentSheet || "",
                  preserveIndex: true,
                  fromProject: true,
                  isCurrent,
                });
              } catch (e) {
                if (!isCurrent()) return false;
                console.error(e);
                this._lastLocalLoadFailure = this._lastLocalLoadFailure || "render";
              }
              // 过期恢复不得把原设计标记为数据源缺失、更新导航或弹错误提示。
              if (!isCurrent()) return false;
              if (!loaded) {
                const reason = this._lastLocalLoadFailure || "missing";
                // 不调用 close：保留 datasetId、文件名、字段绑定和 batch 状态，便于重连及再次保存。
                this.markSourceUnavailable(meta, reason);
                const name = meta.fileName || meta.datasetId;
                Utils.toast(
                  `关联数据源不可用：${name}（${this._unavailableReasonText(reason)}）。项目设计和字段绑定已保留，请重新关联数据源。`,
                  "error",
                );
                return false;
              }
              if (!isCurrent()) return false;
              this.updateNavUI();
              return true;
            }
            if (!meta || !meta.fileHandleId) {
              await this.close({ preserveCopyField: true, preserveBatch: true });
              return true;
            }
            const { fileHandleId, fileName, currentSheet } = meta;
            App.state.dataSource.currentSheet = currentSheet;
            try {
              const handle = await idbKeyval.get(fileHandleId);
              if (!isCurrent()) return false;
              if (handle) {
                const loaded = await this.loadFromHandle(handle, fileHandleId, { isCurrent });
                return isCurrent() && loaded;
              }
              if (!isCurrent()) return false;
              Utils.toast(`无法找到关联文件: ${fileName}`, "error");
              await this.close({ preserveCopyField: true, preserveBatch: true });
              return false;
            } catch (e) {
              if (!isCurrent()) return false;
              console.error("DB Error", e);
              await this.close({ preserveCopyField: true, preserveBatch: true });
              return false;
            }
          },
          // 用历史记录里冻结的数据行替代外部文件：不读文件、不自动刷新，页数与内容与输出时一致
          loadFrozen: function (frozen) {
            if (!frozen) return false;
            this.cancelBindingRefresh();
            const sheets = frozen.sheets && typeof frozen.sheets === "object" ? frozen.sheets : {};
            const fallbackSheet = Array.isArray(frozen.sheetNames) && frozen.sheetNames.length ? frozen.sheetNames[0] : "";
            const sheet = frozen.currentSheet || fallbackSheet;
            const rows = Array.isArray(sheets[sheet]) ? sheets[sheet] : Array.isArray(frozen.data) ? frozen.data : [];
            App.state.dataSource = {
              fileHandle: null,
              fileHandleId: "",
              sourceKind: "frozen",
              datasetId: "",
              fileName: frozen.fileName || "",
              workbook: null,
              sheetNames: Array.isArray(frozen.sheetNames) && frozen.sheetNames.length ? frozen.sheetNames.slice() : [sheet].filter(Boolean),
              currentSheet: sheet,
              data: rows,
              headers: Array.isArray(frozen.headers) && frozen.headers.length ? frozen.headers.slice() : Object.keys(rows[0] || {}),
              isActive: true,
              copyField: frozen.copyField || "",
              identityField: frozen.identityField || "",
              printRows: Array.isArray(frozen.printRows) && frozen.printRows.length ? frozen.printRows.slice() : null,
              imgDirHandle: null,
              imgDirId: frozen.imgDirId || null,
              isRequestingPerm: false,
              imgDirCache: {},
              frozen: true,
              lastModified: 0,
            };
            this._sheetCache = {};
            Object.keys(sheets).forEach((name) => {
              if (Array.isArray(sheets[name])) this._sheetCache[name] = sheets[name];
            });
            if (!this._sheetCache[sheet]) this._sheetCache[sheet] = rows;
            this._invalidateVirtual();
            this.updateUI();
            this.updateNavUI();
            return true;
          },
          selectImageDir: async function () {
            const act = App.canvas.getActiveObject();
            if (!act || act.type !== "image") return Utils.toast("请先选中一个图片对象", "error");
            try {
              const handle = await window.showDirectoryPicker({
                id: "vdp_images_dir_common",
                mode: "read",
              });
              let finalHandleId = null;
              try {
                const entries = await idbKeyval.entries();
                for (const [key, storedHandle] of entries) {
                  if (storedHandle && storedHandle.kind === "directory" && typeof storedHandle.isSameEntry === "function") {
                    const isSame = await handle.isSameEntry(storedHandle);
                    if (isSame) {
                      finalHandleId = key;
                      break;
                    }
                  }
                }
              } catch (checkErr) {
                console.warn("检查重复文件夹句柄失败，将创建新 ID", checkErr);
              }

              if (!finalHandleId) {
                finalHandleId = Utils.generateUniqueId();
                await idbKeyval.set(finalHandleId, handle);
              } else {
                await idbKeyval.set(finalHandleId, handle);
              }

              if (!App.state.dataSource.imgDirCache) {
                App.state.dataSource.imgDirCache = {};
              }
              App.state.dataSource.imgDirCache[finalHandleId] = handle;
              act.set({
                imgDirId: finalHandleId,
                imgDirName: handle.name,
              });
              Utils.toast(`已绑定文件夹: ${handle.name}`);
              const binding = act.dataBinding;
              if (binding && binding.type === "variable") {
                const pageIndex = App.dataSource._currentVirtual().rowIndex;
                const val = this._getBoundValue(act, pageIndex);
                if (val) {
                  await this._updateImageAsync(act, val);
                  App.canvas.renderAll();
                }
              }

              App.ui.updateInspector();
              App.history.saveState();
            } catch (err) {
              if (err.name !== "AbortError") {
                console.error(err);
                Utils.toast("无法访问文件夹", "error");
              }
            }
          },

          restoreImageDir: async function (savedId) {
            if (!savedId) return;
            try {
              const handle = await idbKeyval.get(savedId);
              if (handle) {
                this.imgDirId = savedId;
                App.state.dataSource.imgDirHandle = handle;
              }
            } catch (e) {
              console.warn("Restore ImgDir Failed", e);
            }
          },

          getImageBlob: async function (filename, dirId) {
            if (!filename || !dirId) return null;
            if (!App.state.dataSource.imgDirCache) {
              App.state.dataSource.imgDirCache = {};
            }
            let handle = App.state.dataSource.imgDirCache[dirId];
            if (!handle) {
              try {
                handle = await idbKeyval.get(dirId);
                if (handle) {
                  App.state.dataSource.imgDirCache[dirId] = handle;
                }
              } catch (e) {
                console.warn("读取文件夹句柄失败", e);
              }
            }

            if (!handle) return null;
            let perm = "prompt";
            try {
              perm = await handle.queryPermission({ mode: "read" });
            } catch (e) {
              console.warn("Permission query failed", e);
            }

            if (perm !== "granted") {
              if (this.isRequestingPerm) return null;
              this.isRequestingPerm = true;
              const granted = await this.requestPermissionUI(handle);
              this.isRequestingPerm = false;
              if (!granted) return null;
            }

            try {
              const fileHandle = await handle.getFileHandle(filename);
              return await fileHandle.getFile();
            } catch (e) {
              return null;
            }
          },
        },

        paper: {
          defaults: {
            blank: {
              label: "空白纸",
            },
            ruled: {
              label: "横线纸",
              rowCount: 20,
              strokeWidth: 1,
              gridColor: "#000000",
              doubleFirst: true,
              doubleLast: true,
              ruledClosed: false,
            },
            grid: {
              label: "方格纸",
              gridColumns: 24,
              strokeWidth: 1,
              gridColor: "#000000",
              doubleBorder: true,
              gridDashed: false,
            },
            composition: {
              label: "作文纸",
              columnCount: 12,
              rowCount: 15,
              strokeWidth: 1,
              gridColor: "#000000",
              doubleBorder: true,
            },
            english: {
              label: "英文纸",
              rowCount: 10,
              englishLineGap: 3,
              englishGroupGap: 10,
              englishOffset: 0,
              strokeWidth: 1,
            },
            music: {
              label: "乐谱纸",
              staffCount: 12,
              staffLineGap: 2.5,
              staffGroupGap: 12,
              strokeWidth: 1,
              staffLineCount: 5,
              gridColor: "#000000",
            },
            tianzige: {
              label: "田字格",
              tianSize: 18,
              tianInnerScale: 0.5,
              strokeWidth: 1,
              doubleBorder: true,
              gridDashed: true,
            },
            mizige: {
              label: "米字格",
              tianSize: 18,
              tianInnerScale: 0.5,
              strokeWidth: 1,
              doubleBorder: true,
              gridDashed: true,
            },
            huizige: {
              label: "回字格",
              tianSize: 18,
              tianInnerScale: 0.4,
              strokeWidth: 1,
              doubleBorder: true,
              huiInnerW: 8,
              huiInnerH: 10,
              gridDashed: true,
            },
            jiugongge: {
              label: "宫格纸",
              tianSize: 18,
              tianInnerScale: 0.4,
              strokeWidth: 1,
              doubleBorder: true,
              jiuCols: 3,
              jiuRows: 3,
            },
            dots: {
              label: "点阵纸",
              dotSpace: 5,
              dotSize: 0.5,
              gridColor: "#000000",
              marginTop: 0,
              marginBottom: 0,
              marginLeft: 0,
              marginRight: 0,
              otStagger: false,
            },
            triangle: {
              label: "等距网格",
              geoSize: 10,
              strokeWidth: 1,
              gridColor: "#000000",
              marginTop: 0,
              marginBottom: 0,
              marginLeft: 0,
              marginRight: 0,
            },
            hexagon: {
              label: "六边形网格",
              strokeWidth: 1,
              gridColor: "#000000",
              marginTop: 0,
              marginBottom: 0,
              marginLeft: 0,
              marginRight: 0,
            },
            label: {
              label: "标签打印",
              labelWidth: 105,
              labelHeight: 74.2,
              labelCols: 2,
              labelRows: 4,
              labelGapH: 0,
              labelGapV: 0,
              marginTop: 0,
              marginBottom: 0,
              marginLeft: 0,
              marginRight: 0,
              labelQuantity: 1,
            },
          },

          renderers: {
            blank: function (cfg, canvas) {
              return;
            },
            
            ruled: function (cfg, canvas, opts = {}) {
              if (cfg.rowCount <= 0) return;
              const GAP = 3;
              const thickW = cfg.strokeWidth + 2;
              const padTop = cfg.doubleFirst ? GAP + thickW / 2 : cfg.strokeWidth / 2;
              const padBottom = cfg.doubleLast ? GAP + thickW / 2 : cfg.strokeWidth / 2;
              const padX = cfg.ruledClosed && cfg.ruledClosedDouble ? GAP + thickW / 2 : cfg.strokeWidth / 2;
              const startX = Math.max(cfg.marginLeft, padX);
              const endX = App.state.baseWidth - Math.max(cfg.marginRight, padX);
              const startY = Math.max(cfg.marginTop, padTop) + (opts.startYOffset || 0);
              const contentHeight = App.state.baseHeight - Math.max(cfg.marginBottom, padBottom) - startY;
              if (endX - startX <= 0 || contentHeight <= 0) return;
              const lineHeight = contentHeight / cfg.rowCount;
              const gridLines = [];
              const dashArr = cfg.gridDashed ? [cfg.gridDashArray, cfg.gridDashArray] : null;
              const outerTop = cfg.doubleFirst ? startY - GAP : startY;
              const outerBottom = cfg.doubleLast ? startY + cfg.rowCount * lineHeight + GAP : startY + cfg.rowCount * lineHeight;
              const innerTop = cfg.doubleFirst ? startY + GAP : startY;
              const innerBottom = cfg.doubleLast ? startY + cfg.rowCount * lineHeight - GAP : startY + cfg.rowCount * lineHeight;
              let xOuterL = startX,
                xOuterR = endX;
              let xInnerL = startX,
                xInnerR = endX;
              if (cfg.ruledClosed && cfg.ruledClosedDouble) {
                xOuterL = startX - GAP;
                xOuterR = endX + GAP;
                xInnerL = startX + GAP;
                xInnerR = endX - GAP;
              }

              const addLine = (y, w, xStart, xEnd, extra = {}) => {
                gridLines.push(
                  new fabric.Line([xStart, y, xEnd, y], {
                    stroke: cfg.gridColor,
                    strokeWidth: w,
                    selectable: false,
                    evented: false,
                    isGrid: true,
                    strokeLineCap: "butt",
                    excludeFromExport: true,
                    originX: "center",
                    originY: "center",
                    ...extra,
                  }),
                );
              };
              for (let i = 0; i <= cfg.rowCount; i++) {
                const y = startY + i * lineHeight;
                if (i === 0 && cfg.doubleFirst) {
                  addLine(y - GAP, thickW, xOuterL, xOuterR);
                  addLine(y + GAP, Math.max(1, cfg.strokeWidth), xInnerL, xInnerR);
                } else if (i === cfg.rowCount && cfg.doubleLast) {
                  addLine(y - GAP, Math.max(1, cfg.strokeWidth), xInnerL, xInnerR);
                  addLine(y + GAP, thickW, xOuterL, xOuterR);
                } else {
                  addLine(
                    y,
                    cfg.strokeWidth,
                    xInnerL,
                    xInnerR,
                    dashArr && i > 0 && i < cfg.rowCount
                      ? {
                          strokeDashArray: dashArr,
                        }
                      : {},
                  );
                }
              }

              if (cfg.ruledClosed) {
                const edgeBase = {
                  stroke: cfg.gridColor,
                  selectable: false,
                  evented: false,
                  isGrid: true,
                  excludeFromExport: true,
                  originX: "center",
                  originY: "center",
                  strokeLineCap: "butt",
                };
                const extendDist = thickW / 2;
                const outerY1 = outerTop - extendDist;
                const outerY2 = outerBottom + extendDist;
                const drawEdge = (x, side) => {
                  if (cfg.ruledClosedDouble) {
                    const outerX = side === "left" ? x - GAP : x + GAP;
                    const innerX = side === "left" ? x + GAP : x - GAP;
                    const innerY1 = innerTop - Math.max(1, cfg.strokeWidth) / 2;
                    const innerY2 = innerBottom + Math.max(1, cfg.strokeWidth) / 2;
                    return [
                      new fabric.Line([outerX, outerY1, outerX, outerY2], {
                        ...edgeBase,
                        strokeWidth: thickW,
                      }),
                      new fabric.Line([innerX, innerY1, innerX, innerY2], {
                        ...edgeBase,
                        strokeWidth: Math.max(1, cfg.strokeWidth),
                      }),
                    ];
                  }
                  return [
                    new fabric.Line([x, outerY1, x, outerY2], {
                      ...edgeBase,
                      strokeWidth: Math.max(1, cfg.strokeWidth),
                    }),
                  ];
                };
                [...drawEdge(startX, "left"), ...drawEdge(endX, "right")].forEach((l) => gridLines.push(l));
              }

              gridLines.forEach((l) => {
                canvas.add(l);
                canvas.sendToBack(l);
              });
            },

            english: function (cfg, canvas) {
              const startX = cfg.marginLeft;
              const endX = App.state.baseWidth - cfg.marginRight;
              const startY = cfg.marginTop + cfg.englishOffset;
              const usableHeight = App.state.baseHeight - startY - cfg.marginBottom;
              if (usableHeight <= 0 || endX - startX <= 0) return;
              const lineGap = Math.max(cfg.englishLineGap, 1);
              const groupGap = Math.max(0, cfg.englishGroupGap ?? cfg.englishLineGap);
              const cellHeight = lineGap * 3;
              const maxGroups = Math.max(0, Math.floor((usableHeight + groupGap) / (cellHeight + groupGap)));
              const staffCount = Math.min(cfg.rowCount, maxGroups);
              if (staffCount <= 0) return;
              const dashArr = cfg.gridDashed ? [cfg.gridDashArray, cfg.gridDashArray] : null;
              const lines = [];
              for (let s = 0; s < staffCount; s++) {
                const base = startY + s * (cellHeight + groupGap);
                for (let i = 0; i < 4; i++) {
                  const y = base + i * lineGap;
                  lines.push(
                    new fabric.Line([startX, y, endX, y], {
                      stroke: cfg.gridColor,
                      strokeWidth: cfg.strokeWidth,
                      strokeDashArray: i === 2 || !dashArr ? null : dashArr,
                      selectable: false,
                      evented: false,
                      isGrid: true,
                      excludeFromExport: true,
                      originX: "center",
                      originY: "center",
                    }),
                  );
                }
              }
              lines.forEach((l) => {
                canvas.add(l);
                canvas.sendToBack(l);
              });
            },

            grid: function (cfg, canvas) {
              const startX = cfg.marginLeft;
              const endX = App.state.baseWidth - cfg.marginRight;
              const startY = cfg.marginTop;
              const endY = App.state.baseHeight - cfg.marginBottom;
              if (endX - startX <= 0 || endY - startY <= 0) return;
              const cols = Math.max(1, cfg.gridColumns || 1);
              const cellSizeX = (endX - startX) / cols;
              let rows = Math.max(1, Math.round((endY - startY) / cellSizeX));
              let cellSize = (endY - startY) / rows;
              cellSize = Math.min(cellSize, cellSizeX);
              rows = Math.max(1, Math.round((endY - startY) / cellSize));
              cellSize = (endY - startY) / rows;
              const gridW = cellSize * cols;
              const gridH = endY - startY;
              const dash = cfg.gridDashed ? [cfg.gridDashArray, cfg.gridDashArray] : null;
              const lines = [];
              for (let i = 1; i < cols; i++) {
                const x = startX + i * cellSize;
                lines.push(
                  new fabric.Line([x, startY, x, startY + gridH], {
                    stroke: cfg.gridColor,
                    strokeWidth: cfg.strokeWidth,
                    strokeDashArray: dash,
                    selectable: false,
                    evented: false,
                    isGrid: true,
                    excludeFromExport: true,
                    originX: "center",
                    originY: "center",
                    strokeLineCap: "butt",
                  }),
                );
              }
              for (let j = 1; j < rows; j++) {
                const y = startY + j * cellSize;
                lines.push(
                  new fabric.Line([startX, y, startX + gridW, y], {
                    stroke: cfg.gridColor,
                    strokeWidth: cfg.strokeWidth,
                    strokeDashArray: dash,
                    selectable: false,
                    evented: false,
                    isGrid: true,
                    excludeFromExport: true,
                    originX: "center",
                    originY: "center",
                    strokeLineCap: "butt",
                  }),
                );
              }

              this._drawBorder(canvas, startX, startY, gridW, gridH, cfg);
              lines.forEach((l) => {
                canvas.add(l);
                canvas.sendToBack(l);
              });
            },

            composition: function (cfg, canvas) {
              if (cfg.rowCount <= 0) return;
              const startX = cfg.marginLeft;
              const startY = cfg.marginTop;
              const availW = App.state.baseWidth - cfg.marginLeft - cfg.marginRight;
              const availH = App.state.baseHeight - cfg.marginTop - cfg.marginBottom;
              if (availW <= 0 || availH <= 0) return;
              const colCount = Math.max(1, cfg.columnCount);
              const rowCount = Math.max(1, cfg.rowCount);
              const cellW = availW / colCount;
              const totalRowH = availH / rowCount;
              const cellH = totalRowH * 0.75;
              const lines = [];
              const hLineOpts = {
                stroke: cfg.gridColor,
                strokeWidth: cfg.strokeWidth,
                selectable: false,
                evented: false,
                isGrid: true,
                excludeFromExport: true,
                originX: "center",
                originY: "center",
                strokeLineCap: "butt",
              };
              for (let r = 0; r < rowCount; r++) {
                const currentTop = startY + r * totalRowH;
                const currentBottom = currentTop + cellH;
                for (let c = 1; c < colCount; c++) {
                  const x = startX + c * cellW;
                  lines.push(new fabric.Line([x, currentTop, x, currentBottom], hLineOpts));
                }

                lines.push(new fabric.Line([startX, currentTop, startX + availW, currentTop], hLineOpts));
                lines.push(new fabric.Line([startX, currentBottom, startX + availW, currentBottom], hLineOpts));
              }

              this._drawBorder(canvas, startX, startY, availW, availH, cfg);
              lines.forEach((l) => {
                canvas.add(l);
                canvas.sendToBack(l);
              });
            },

            music: function (cfg, canvas) {
              const startX = cfg.marginLeft;
              const endX = App.state.baseWidth - cfg.marginRight;
              const availHeight = App.state.baseHeight - cfg.marginTop - cfg.marginBottom;
              if (availHeight <= 0 || endX - startX <= 0) return;
              let lineGap = Math.max(1, cfg.staffLineGap);
              let groupGap = Math.max(0, cfg.staffGroupGap);
              const lineCount = Math.max(1, cfg.staffLineCount);
              const spaceCount = Math.max(0, lineCount - 1);
              const staffHeight = lineGap * spaceCount;
              let totalHeight = cfg.staffCount * staffHeight + (cfg.staffCount - 1) * groupGap;
              if (totalHeight > availHeight) {
                const scale = availHeight / totalHeight;
                lineGap *= scale;
                groupGap *= scale;
              }

              const finalStaffHeight = lineGap * spaceCount;
              const startY = cfg.marginTop + (availHeight - (cfg.staffCount * finalStaffHeight + (cfg.staffCount - 1) * groupGap)) / 2;
              const lines = [];
              for (let s = 0; s < cfg.staffCount; s++) {
                const top = startY + s * (finalStaffHeight + groupGap);
                for (let i = 0; i < lineCount; i++) {
                  const y = top + i * lineGap;
                  lines.push(
                    new fabric.Line([startX, y, endX, y], {
                      stroke: cfg.gridColor,
                      strokeWidth: cfg.strokeWidth,
                      selectable: false,
                      evented: false,
                      isGrid: true,
                      excludeFromExport: true,
                      originX: "center",
                      originY: "center",
                    }),
                  );
                }
              }
              lines.forEach((l) => {
                canvas.add(l);
                canvas.sendToBack(l);
              });
            },

            // --- 辅助：田字格/米字格/回字格/九宫格通用绘制 ---
            drawTianBase: function (cfg, canvas, options = {}) {
              const borderPad = cfg.doubleBorder ? 4 + cfg.strokeWidth : cfg.strokeWidth / 2;
              const startX = Math.max(cfg.marginLeft, borderPad);
              const startY = Math.max(cfg.marginTop, borderPad);
              const endX = App.state.baseWidth - Math.max(cfg.marginRight, borderPad);
              const endY = App.state.baseHeight - Math.max(cfg.marginBottom, borderPad);
              if (endX - startX <= 0 || endY - startY <= 0) return;
              let baseSize = Math.max(6, cfg.tianSize);
              let cols = Math.max(1, Math.round((endX - startX) / baseSize));
              let rows = Math.max(1, Math.round((endY - startY) / baseSize));
              let size = Math.min((endX - startX) / cols, (endY - startY) / rows);
              rows = Math.max(1, Math.round((endY - startY) / size));
              size = (endY - startY) / rows;
              cols = Math.max(1, Math.round((endX - startX) / size));
              size = Math.min(size, (endX - startX) / cols);
              const gridW = cols * size;
              const gridH = rows * size;
              const scale = cfg.tianInnerScale || 0.4;
              const calculatedWidth = cfg.strokeWidth * scale;
              const innerWidth = Math.max(0.3, Math.min(calculatedWidth, cfg.strokeWidth - 0.1));
              const innerDash = cfg.gridDashed ? [cfg.gridDashArray, cfg.gridDashArray] : null;
              const lines = [];
              for (let c = 1; c < cols; c++) {
                const x = startX + c * size;
                lines.push(
                  new fabric.Line([x, startY, x, startY + gridH], {
                    stroke: cfg.gridColor,
                    strokeWidth: cfg.strokeWidth,
                    selectable: false,
                    evented: false,
                    isGrid: true,
                    excludeFromExport: true,
                    originX: "center",
                    originY: "center",
                    strokeLineCap: "butt",
                  }),
                );
              }
              for (let r = 1; r < rows; r++) {
                const y = startY + r * size;
                lines.push(
                  new fabric.Line([startX, y, startX + gridW, y], {
                    stroke: cfg.gridColor,
                    strokeWidth: cfg.strokeWidth,
                    selectable: false,
                    evented: false,
                    isGrid: true,
                    excludeFromExport: true,
                    originX: "center",
                    originY: "center",
                    strokeLineCap: "butt",
                  }),
                );
              }

              const innerOpts = {
                selectable: false,
                evented: false,
                isGrid: true,
                excludeFromExport: true,
                originX: "center",
                originY: "center",
                strokeLineCap: "butt",
              };
              for (let c = 0; c < cols; c++) {
                for (let r = 0; r < rows; r++) {
                  const x = startX + c * size;
                  const y = startY + r * size;
                  const cx = x + size / 2;
                  const cy = y + size / 2;
                  if (options.subGrid) {
                    const nCols = Math.max(1, cfg.jiuCols);
                    const nRows = Math.max(1, cfg.jiuRows);
                    if (nCols > 1) {
                      const stepX = size / nCols;
                      for (let i = 1; i < nCols; i++) {
                        const lx = x + stepX * i;
                        lines.push(
                          new fabric.Line([lx, y, lx, y + size], {
                            stroke: cfg.gridColor,
                            strokeWidth: innerWidth,
                            strokeDashArray: innerDash,
                            ...innerOpts,
                          }),
                        );
                      }
                    }
                    if (nRows > 1) {
                      const stepY = size / nRows;
                      for (let j = 1; j < nRows; j++) {
                        const ly = y + stepY * j;
                        lines.push(
                          new fabric.Line([x, ly, x + size, ly], {
                            stroke: cfg.gridColor,
                            strokeWidth: innerWidth,
                            strokeDashArray: innerDash,
                            ...innerOpts,
                          }),
                        );
                      }
                    }
                  }

                  if (options.cross !== false) {
                    lines.push(
                      new fabric.Line([x, cy, x + size, cy], {
                        stroke: cfg.gridColor,
                        strokeWidth: innerWidth,
                        strokeDashArray: innerDash,
                        ...innerOpts,
                      }),
                    );
                    lines.push(
                      new fabric.Line([cx, y, cx, y + size], {
                        stroke: cfg.gridColor,
                        strokeWidth: innerWidth,
                        strokeDashArray: innerDash,
                        ...innerOpts,
                      }),
                    );
                  }
                  if (options.diagonals) {
                    lines.push(
                      new fabric.Line([x, y, x + size, y + size], {
                        stroke: cfg.gridColor,
                        strokeWidth: innerWidth,
                        strokeDashArray: innerDash,
                        ...innerOpts,
                      }),
                    );
                    lines.push(
                      new fabric.Line([x, y + size, x + size, y], {
                        stroke: cfg.gridColor,
                        strokeWidth: innerWidth,
                        strokeDashArray: innerDash,
                        ...innerOpts,
                      }),
                    );
                  }
                  if (options.innerSquare) {
                    const safeW = Math.min(cfg.huiInnerW, size);
                    const safeH = Math.min(cfg.huiInnerH, size);
                    lines.push(
                      new fabric.Rect({
                        left: cx,
                        top: cy,
                        width: safeW,
                        height: safeH,
                        fill: "transparent",
                        stroke: cfg.gridColor,
                        strokeWidth: innerWidth,
                        strokeDashArray: innerDash,
                        ...innerOpts,
                      }),
                    );
                  }
                }
              }

              this._drawBorder(canvas, startX, startY, gridW, gridH, cfg);
              lines.forEach((l) => {
                canvas.add(l);
                canvas.sendToBack(l);
              });
            },

            dots: function (cfg, canvas) {
              const startX = cfg.marginLeft;
              const startY = cfg.marginTop;
              const endX = App.state.baseWidth - cfg.marginRight;
              const endY = App.state.baseHeight - cfg.marginBottom;
              const w = endX - startX;
              const h = endY - startY;
              if (w <= 0 || h <= 0) return;
              const space = Math.max(2, cfg.dotSpace);
              const r = cfg.dotSize / 2;
              const rowHeight = cfg.dotStagger ? (space * Math.sqrt(3)) / 2 : space;
              // 点阵用一个小图案平铺，避免加载时为成千上万个圆点生成巨大的 Path 命令。
              const scale = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
              const tileW = cfg.dotStagger ? space * 2 : space;
              const tileH = cfg.dotStagger ? rowHeight * 2 : rowHeight;
              const tile = document.createElement("canvas");
              tile.width = Math.max(1, Math.ceil(tileW * scale));
              tile.height = Math.max(1, Math.ceil(tileH * scale));
              const ctx = tile.getContext("2d");
              ctx.scale(scale, scale);
              ctx.fillStyle = cfg.gridColor;
              const drawDot = (x, y) => {
                ctx.beginPath();
                ctx.arc(x, y, r, 0, Math.PI * 2);
                ctx.fill();
              };
              if (cfg.dotStagger) {
                const evenY = rowHeight / 2;
                const oddY = rowHeight * 1.5;
                drawDot(space / 2, evenY);
                drawDot((space * 3) / 2, evenY);
                drawDot(0, oddY);
                drawDot(space, oddY);
                drawDot(space * 2, oddY);
              } else {
                drawDot(space / 2, rowHeight / 2);
              }

              const pattern = new fabric.Pattern({
                source: tile,
                repeat: "repeat",
                patternTransform: [1 / scale, 0, 0, 1 / scale, 0, 0],
              });
              const dotGrid = new fabric.Rect({
                left: startX,
                top: startY,
                width: w,
                height: h,
                fill: pattern,
                stroke: null,
                strokeWidth: 0,
                selectable: false,
                evented: false,
                isGrid: true,
                excludeFromExport: true,
                objectCaching: false,
              });
              canvas.add(dotGrid);
              canvas.sendToBack(dotGrid);
            },

            triangle: function (cfg, canvas) {
              const startX = cfg.marginLeft;
              const startY = cfg.marginTop;
              const endX = App.state.baseWidth - cfg.marginRight;
              const endY = App.state.baseHeight - cfg.marginBottom;
              const w = endX - startX;
              const h = endY - startY;
              if (w <= 0 || h <= 0) return;
              const side = Math.max(2, cfg.geoSize);
              const triHeight = (Math.sqrt(3) / 2) * side;
              const cols = Math.ceil(w / side) + 2;
              const rows = Math.ceil(h / triHeight) + 2;
              let pathData = "";
              const addClippedLine = (x1, y1, x2, y2) => {
                const line = Utils.clipLine(x1, y1, x2, y2, startX, startY, endX, endY);
                if (line) {
                  pathData += `M ${line.x1.toFixed(2)} ${line.y1.toFixed(2)} L ${line.x2.toFixed(2)} ${line.y2.toFixed(2)} `;
                }
              };
              for (let row = -1; row < rows; row++) {
                const yBase = startY + row * triHeight;
                const offsetX = row % 2 === 0 ? 0 : side / 2;
                for (let col = -1; col < cols; col++) {
                  const cx = startX + col * side + offsetX;
                  if (cx < startX - side && cx > endX + side && yBase < startY - triHeight && yBase > endY + triHeight) continue;
                  addClippedLine(cx, yBase, cx - side / 2, yBase + triHeight);
                  addClippedLine(cx - side / 2, yBase + triHeight, cx + side / 2, yBase + triHeight);
                  addClippedLine(cx + side / 2, yBase + triHeight, cx, yBase);
                }
              }

              const dash = cfg.gridDashed ? [cfg.gridDashArray, cfg.gridDashArray] : null;
              this._addPathToCanvas(canvas, pathData, cfg, {
                objectCaching: false,
                fill: "transparent",
                strokeLineCap: "square",
                strokeDashArray: dash,
              });
            },

            hexagon: function (cfg, canvas) {
              const startX = cfg.marginLeft;
              const startY = cfg.marginTop;
              const endX = App.state.baseWidth - cfg.marginRight;
              const endY = App.state.baseHeight - cfg.marginBottom;
              const w = endX - startX;
              const h = endY - startY;
              if (w <= 0 || h <= 0) return;
              const r = cfg.geoSize;
              const hexW = Math.sqrt(3) * r;
              const vertDist = 1.5 * r;
              const cols = Math.ceil(w / hexW) + 2;
              const rows = Math.ceil(h / vertDist) + 2;
              let pathData = "";
              const addClippedLine = (x1, y1, x2, y2) => {
                const line = Utils.clipLine(x1, y1, x2, y2, startX, startY, endX, endY);
                if (line) {
                  pathData += `M ${line.x1.toFixed(2)} ${line.y1.toFixed(2)} L ${line.x2.toFixed(2)} ${line.y2.toFixed(2)} `;
                }
              };
              for (let row = -1; row < rows; row++) {
                for (let col = -1; col < cols; col++) {
                  const xOffset = row % 2 !== 0 ? hexW / 2 : 0;
                  const cx = startX + col * hexW + xOffset;
                  const cy = startY + row * vertDist;
                  if (cx < startX - hexW || cx > endX + hexW || cy < startY - r || cy > endY + r) continue;
                  const pts = [];
                  for (let i = 0; i < 6; i++) {
                    const angle = (Math.PI / 180) * (30 + 60 * i);
                    pts.push({
                      x: cx + r * Math.cos(angle),
                      y: cy + r * Math.sin(angle),
                    });
                  }
                  for (let i = 0; i < 6; i++) {
                    addClippedLine(pts[i].x, pts[i].y, pts[(i + 1) % 6].x, pts[(i + 1) % 6].y);
                  }
                }
              }

              const dash = cfg.gridDashed ? [cfg.gridDashArray, cfg.gridDashArray] : null;
              this._addPathToCanvas(canvas, pathData, cfg, {
                objectCaching: false,
                fill: "transparent",
                strokeLineCap: "square",
                strokeDashArray: dash,
              });
            },

            label: function (cfg, canvas) {
              if (App.state.label.mode !== "design") return;
              const w = App.state.baseWidth;
              const h = App.state.baseHeight;
              canvas.add(
                new fabric.Rect({
                  left: 0,
                  top: 0,
                  width: w,
                  height: h,
                  fill: "transparent",
                  strokeWidth: 1,
                  selectable: false,
                  evented: false,
                  isGrid: true,
                }),
              );
            },
            
            _addPathToCanvas: function (canvas, pathData, cfg, styleOpts) {
              if (!pathData || pathData.length === 0) return;
              const opts = {
                fill: "transparent",
                stroke: cfg.gridColor,
                strokeWidth: cfg.strokeWidth,
                selectable: false,
                evented: false,
                isGrid: true,
                excludeFromExport: true,
                objectCaching: false,
                noScaleCache: true,
                strokeLineCap: "round",
                strokeLineJoin: "round",
                ...(styleOpts || {}),
              };
              const path = new fabric.Path(pathData, opts);
              canvas.add(path);
              canvas.sendToBack(path);
            },

            tianzige: function (cfg, canvas) {
              this.drawTianBase(cfg, canvas, {
                cross: true,
              });
            },
            mizige: function (cfg, canvas) {
              this.drawTianBase(cfg, canvas, {
                cross: true,
                diagonals: true,
              });
            },
            huizige: function (cfg, canvas) {
              this.drawTianBase(cfg, canvas, {
                cross: true,
                innerSquare: true,
                squareRatio: cfg.tianInnerScale || 0.5,
              });
            },
            jiugongge: function (cfg, canvas) {
              this.drawTianBase(cfg, canvas, {
                subGrid: true,
                cross: false,
                diagonals: false,
                innerSquare: false,
              });
            },

            _drawBorder: function (canvas, x, y, w, h, cfg) {
              if (cfg.doubleBorder) this._drawDoubleFrame(canvas, x, y, w, h, cfg);
              else this._drawSingleFrame(canvas, x, y, w, h, cfg);
            },

            _drawSingleFrame: function (canvas, x, y, w, h, cfg) {
              canvas.add(
                new fabric.Rect({
                  fill: "transparent",
                  stroke: cfg.gridColor,
                  selectable: false,
                  evented: false,
                  isGrid: true,
                  excludeFromExport: true,
                  originX: "left",
                  originY: "top",
                  objectCaching: false,
                  strokeLineCap: "square",
                  strokeLineJoin: "miter",
                  left: x,
                  top: y,
                  width: w,
                  height: h,
                  strokeWidth: cfg.strokeWidth,
                }),
              );
            },

            _drawDoubleFrame: function (canvas, x, y, w, h, cfg) {
              const GAP = 3;
              const thickW = cfg.strokeWidth + 2;
              const thinW = Math.max(1, cfg.strokeWidth);
              const common = {
                fill: "transparent",
                stroke: cfg.gridColor,
                selectable: false,
                evented: false,
                isGrid: true,
                excludeFromExport: true,
                originX: "center",
                originY: "center",
                strokeLineJoin: "miter",
                strokeLineCap: "square",
                objectCaching: false,
              };
              const centerX = x + w / 2;
              const centerY = y + h / 2;
              canvas.add(
                new fabric.Rect({
                  ...common,
                  left: centerX,
                  top: centerY,
                  width: w,
                  height: h,
                  strokeWidth: thinW,
                }),
              );
              const offset = GAP + thinW / 2 + thickW / 2;
              canvas.add(
                new fabric.Rect({
                  ...common,
                  left: centerX,
                  top: centerY,
                  width: w + offset * 2,
                  height: h + offset * 2,
                  strokeWidth: thickW,
                }),
              );
            },
          },

          init: function () {
            const select = document.getElementById("paperType");
            if (select) {
              select.innerHTML = "";
              Object.keys(this.defaults).forEach((key) => {
                const opt = document.createElement("option");
                opt.value = key;
                opt.innerText = this.defaults[key].label;
                select.appendChild(opt);
              });
            }

            const initialType = select.value || "blank";
            this.changeType(initialType, true);
            this.updateSize();
          },

          changeType: function (type, applyDefaults = false) {
            App.state.paperType = type;
            document.querySelectorAll("[data-paper-types]").forEach((el) => {
              const types = (el.dataset.paperTypes || "").split(",").map((t) => t.trim());
              el.classList.toggle("hidden", !types.includes(type));
            });
            if (type === "label") {
              document.getElementById("labelModeToggle").classList.remove("hidden");
              App.state.label.mode = "design";
              App.state.label.designContent = null;
              App.label.updateToggleButtonUI();
            } else {
              document.getElementById("labelModeToggle").classList.add("hidden");
              if (App.state.label.mode === "preview") App.label.enterDesign();
              const fitLabel = document.getElementById("fitLabelSize");
              if (fitLabel) fitLabel.checked = false;
            }

            if (applyDefaults && this.defaults[type]) {
              const specificConfig = this.defaults[type];
              const baseDefaults = {
                marginTop: 25,
                marginBottom: 25,
                marginLeft: 20,
                marginRight: 20,
                paperBgColor: "#ffffff",
                gridColor: "#000000",
                strokeWidth: 1,
                doubleFirst: false,
                doubleLast: false,
                ruledClosed: false,
                gridDashed: false,
              };
              const finalConfig = { ...baseDefaults, ...specificConfig };
              Object.keys(finalConfig).forEach((key) => {
                if (key === "label") return;
                const el = document.getElementById(key);
                if (el) el.type === "checkbox" ? (el.checked = !!finalConfig[key]) : (el.value = finalConfig[key]);
              });
            }

            this.updateSettings();
            this.updateSize();
          },

          updateSettings: function () {
            const rc = document.getElementById("rowCount");
            if (rc) document.getElementById("rowCountDisplay").value = rc.value;
            const cc = document.getElementById("columnCount");
            if (cc) document.getElementById("columnCountDisplay").value = cc.value;
            const gc = document.getElementById("gridColumns");
            if (gc) document.getElementById("gridColDisplay").value = gc.value;
            App.state.hasUnsavedChanges = true;
            App.draft.schedule();
            if (App.state.paperType !== "label") {
              this.drawPaper();
            } else if (App.state.label.mode === "design") {
              App.paper.updateSize();
            } else {
              App.label.renderPreview();
            }
          },

          getSettings: function () {
            const el = (id) => document.getElementById(id);
            const val = (id, def) => (el(id) ? el(id).value : def);
            const mmVal = (id, def) => {
              if (!el(id)) return def;
              const n = parseFloat(el(id).value);
              return isNaN(n) ? def : n;
            };
            const intVal = (id, def) => {
              const n = parseInt(val(id, def), 10);
              return isNaN(n) ? def : n;
            };
            const floatVal = (id, def) => {
              const n = parseFloat(val(id, def));
              return isNaN(n) ? def : n;
            };
            const chk = (id) => (el(id) ? el(id).checked : false);
            const cfg = {
              customW: intVal("customW", 210),
              customH: intVal("customH", 297),
              type: val("paperType", "ruled"),
              marginTop: mmVal("marginTop", 25) * CONFIG.MM_TO_PX,
              marginBottom: mmVal("marginBottom", 25) * CONFIG.MM_TO_PX,
              marginLeft: mmVal("marginLeft", 20) * CONFIG.MM_TO_PX,
              marginRight: mmVal("marginRight", 20) * CONFIG.MM_TO_PX,
              rowCount: intVal("rowCount", 20),
              gridColor: val("gridColor", "#000000"),
              strokeWidth: floatVal("strokeWidth", 1),
              doubleFirst: chk("doubleFirst"),
              paperOrientation: chk("paperOrientation"),
              dual: chk("paperDual"),
              doubleLast: chk("doubleLast"),
              gridDashed: chk("gridDashed"),
              gridDashArray: intVal("gridDashArray", 4),
              paperBgColor: val("paperBgColor", "#ffffff"),
              englishOffset: mmVal("englishOffset", 0) * CONFIG.MM_TO_PX,
              englishLineGap: mmVal("englishLineGap", 6) * CONFIG.MM_TO_PX,
              englishGroupGap: mmVal("englishGroupGap", 6) * CONFIG.MM_TO_PX,
              columnCount: intVal("columnCount", 12),
              gridColumns: intVal("gridColumns", 24),
              staffCount: intVal("staffCount", 8),
              staffLineGap: mmVal("staffLineGap", 3) * CONFIG.MM_TO_PX,
              staffGroupGap: mmVal("staffGroupGap", 12) * CONFIG.MM_TO_PX,
              staffLineCount: intVal("staffLineCount", 5),
              tianSize: mmVal("tianSize", 20) * CONFIG.MM_TO_PX,
              geoSize: mmVal("geoSize", 10) * CONFIG.MM_TO_PX,
              tianInnerScale: floatVal("tianInnerScale", 0.5),
              ruledClosed: chk("ruledClosed"),
              dotStagger: chk("dotStagger"),
              ruledClosedDouble: chk("ruledClosedDouble"),
              doubleBorder: chk("doubleBorder"),
              huiInnerW: mmVal("huiInnerW", 10) * CONFIG.MM_TO_PX,
              huiInnerH: mmVal("huiInnerH", 10) * CONFIG.MM_TO_PX,
              dotSpace: mmVal("dotSpace", 5) * CONFIG.MM_TO_PX,
              dotSize: mmVal("dotSize", 1) * CONFIG.MM_TO_PX,
              jiuCols: intVal("jiuCols", 3),
              jiuRows: intVal("jiuRows", 3),
              labelWidth: floatVal("labelWidth", 50),
              labelHeight: floatVal("labelHeight", 30),
              labelCols: intVal("labelCols", 3),
              labelRows: intVal("labelRows", 7),
              labelGapH: floatVal("labelGapH", 2.5),
              labelGapV: floatVal("labelGapV", 2.5),
              labelQuantity: intVal("labelQuantity", 1),
              copyField: val("dsCopyField", "") || App.state.dataSource.copyField || "",
              showCropMarks: chk("showCropMarks"),
            };
            if (chk("fitLabelSize")) {
              cfg.labelCols = cfg.labelRows = 1;
              cfg.showCropMarks = false;
              cfg.marginTop = cfg.marginBottom = cfg.marginLeft = cfg.marginRight = cfg.labelGapH = cfg.labelGapV = 0;
            }

            return cfg;
          },

          updateSize: function () {
            const el = (id) => document.getElementById(id);
            const type = el("paperType").value;
            const sizeKey = el("paperSize").value;
            const fitLabel = el("fitLabelSize") && el("fitLabelSize").checked;
            const isDesign = type === "label" && App.state.label.mode === "design";
            App.state.paperType = type;
             const customSizeInputs = el("customSizeInputs");
              if (customSizeInputs) {
                if (sizeKey === "CUSTOM") {
                  customSizeInputs.classList.remove("hidden");
                } else {
                  customSizeInputs.classList.add("hidden");
                }
              }
            if (el("paperOptions")) {
              ["paperOptions", "showMarks", "labelLayout"].forEach((k) => {
                const element = el(k);
                if (element) element.style.display = type === "label" && fitLabel ? "none" : "";
              });
            }

            let w, h;
            const isLand = el("paperOrientation").checked;
            if (isDesign) {
              const cfg = this.getSettings();
              [w, h] = [cfg.labelWidth, cfg.labelHeight];
            } else {
              if (type === "label" && fitLabel) {
                w = parseFloat(el("labelWidth").value) || 50;
                h = parseFloat(el("labelHeight").value) || 30;
              } else {
                let pw, ph;
                if (sizeKey === "CUSTOM") {
                  pw = parseFloat(el("customW").value) || 210;
                  ph = parseFloat(el("customH").value) || 297;
                } else {
                  const sizeDef = CONFIG.SIZES[sizeKey] || CONFIG.SIZES["A4"];
                  pw = sizeDef.w;
                  ph = sizeDef.h;
                }

                [w, h] = isLand ? [Math.max(pw, ph), Math.min(pw, ph)] : [Math.min(pw, ph), Math.max(pw, ph)];
              }
            }

            const dualWrapper = el("dualOptionWrapper");
            if (dualWrapper) {
              if (type !== "label" && isLand) {
                dualWrapper.classList.remove("hidden");
              } else {
                dualWrapper.classList.add("hidden");
                if (el("paperDual").checked) el("paperDual").checked = false;
              }
            }

            const labelText = `${isDesign ? "标签设计" : fitLabel && type === "label" ? "单张标签" : sizeKey} (${w} x ${h} mm)`;
            if (el("canvasSizeLabel")) el("canvasSizeLabel").innerText = labelText;
            App.state.currentPaper = { w, h };
            const baseSize = PaperStudioPure.computePaperPixelSize(w, h, CONFIG.MM_TO_PX);
            App.state.baseWidth = baseSize.width;
            App.state.baseHeight = baseSize.height;
            App.zoom.autoFit();
            if (type === "label" && App.state.label.mode === "preview") {
              App.label.renderPreview();
            } else {
              this.drawPaper();
            }
            App.ruler.draw();
          },

          drawPaper: function () {
            // 加载项目时先完成纸张状态更新，等画布反序列化结束后只绘制一次。
            if (this._suspendRender) return;
            const cfg = this.getSettings();
            const canvas = App.canvas;
            canvas.remove(...canvas.getObjects().filter((o) => o.isGrid));
            canvas.setBackgroundColor(cfg.paperBgColor, canvas.requestRenderAll.bind(canvas));
            const renderer = this.renderers[cfg.type] || this.renderers.ruled;
            try {
              if (cfg.dual && App.state.baseWidth > App.state.baseHeight) {
                const originalBaseWidth = App.state.baseWidth;
                const halfWidth = originalBaseWidth / 2;
                const originalAdd = canvas.add.bind(canvas);
                App.state.baseWidth = halfWidth;
                renderer.call(this.renderers, cfg, canvas);
                canvas.add = function (...objects) {
                  objects.forEach((obj) => {
                    if (obj) {
                      obj.left += halfWidth;
                      if (obj.type === "line") {
                        obj.setCoords();
                      }
                    }
                  });
                  originalAdd(...objects);
                };
                renderer.call(this.renderers, cfg, canvas);
                canvas.add = originalAdd;
                App.state.baseWidth = originalBaseWidth;
                const midLine = new fabric.Line([halfWidth, 0, halfWidth, App.state.baseHeight], {
                  stroke: "#ccc",
                  strokeWidth: 1,
                  strokeDashArray: [10, 10],
                  selectable: false,
                  evented: false,
                  isGrid: true,
                  isCutLine: true,
                  originX: "center",
                  originY: "center",
                });
                canvas.add(midLine);
                canvas.sendToBack(midLine);
              } else {
                renderer.call(this.renderers, cfg, canvas);
              }
            } catch (e) {
              console.warn("Render Error:", e);
            }
            canvas.requestRenderAll();
          },

          drawGrid: function () {
            if (App.state.paperType === "label" && App.state.label.mode === "preview") {
              App.label.renderPreview();
            } else {
              this.drawPaper();
            }
          },

          clearBackground: function () {
            if (!App.canvas.backgroundImage) return;
            App.canvas.setBackgroundImage(null, () => {
              App.canvas.renderAll();
              App.state.editingBackground = false;
              App.canvas.discardActiveObject();
              App.ui.updateInspector();
              App.ui.updateLayerList();
              App.history.saveState();
              Utils.toast("背景图片已移除");
            });
          },
          autoLayoutLabels: function () {
            const type = document.getElementById("paperType").value;
            if (type !== "label") return;
            const el = (id) => document.getElementById(id);
            const val = (id) => parseFloat(el(id).value) || 0;
            const sizeKey = el("paperSize").value;
            let sheetW, sheetH;
            if (sizeKey === "CUSTOM") {
              sheetW = val("customW");
              sheetH = val("customH");
            } else {
              const s = CONFIG.SIZES[sizeKey];
              sheetW = s.w;
              sheetH = s.h;
            }
            const isLand = el("paperOrientation").checked;
            const finalSheetW = isLand ? Math.max(sheetW, sheetH) : Math.min(sheetW, sheetH);
            const finalSheetH = isLand ? Math.min(sheetW, sheetH) : Math.max(sheetW, sheetH);
            const marginTop = val("marginTop");
            const marginBottom = val("marginBottom");
            const marginLeft = val("marginLeft");
            const marginRight = val("marginRight");
            const labelW = val("labelWidth");
            const labelH = val("labelHeight");
            const gapH = val("labelGapH");
            const gapV = val("labelGapV");
            if (labelW <= 0 || labelH <= 0) return;
            const availW = finalSheetW - marginLeft - marginRight;
            const availH = finalSheetH - marginTop - marginBottom;
            const cols = Math.floor((availW + gapH) / (labelW + gapH));
            const rows = Math.floor((availH + gapV) / (labelH + gapV));
            el("labelCols").value = Math.max(1, cols);
            el("labelRows").value = Math.max(1, rows);
            App.paper.updateSettings();
          },
          calcLabelSizeFromGrid: function () {
            const el = (id) => document.getElementById(id);
            const val = (id) => parseFloat(el(id).value) || 0;
            const sizeKey = el("paperSize").value;
            let sheetW, sheetH;
            if (sizeKey === "CUSTOM") {
              sheetW = val("customW");
              sheetH = val("customH");
            } else {
              const s = CONFIG.SIZES[sizeKey];
              sheetW = s.w;
              sheetH = s.h;
            }
            const isLand = el("paperOrientation").checked;
            const finalSheetW = isLand ? Math.max(sheetW, sheetH) : Math.min(sheetW, sheetH);
            const finalSheetH = isLand ? Math.min(sheetW, sheetH) : Math.max(sheetW, sheetH);
            const marginTop = val("marginTop");
            const marginBottom = val("marginBottom");
            const marginLeft = val("marginLeft");
            const marginRight = val("marginRight");
            const gapH = val("labelGapH");
            const gapV = val("labelGapV");
            const cols = parseInt(el("labelCols").value) || 1;
            const rows = parseInt(el("labelRows").value) || 1;
            if (cols < 1 || rows < 1) return Utils.toast("行列数必须大于0", "error");
            const availW = finalSheetW - marginLeft - marginRight;
            const availH = finalSheetH - marginTop - marginBottom;
            const totalGapW = (cols - 1) * gapH;
            const totalGapH = (rows - 1) * gapV;
            let newW = (availW - totalGapW) / cols;
            let newH = (availH - totalGapH) / rows;
            newW = Math.floor(newW * 10) / 10;
            newH = Math.floor(newH * 10) / 10;
            if (newW <= 0 || newH <= 0) {
              return Utils.toast("计算结果无效，请检查边距或间距设置", "error");
            }

            el("labelWidth").value = newW;
            el("labelHeight").value = newH;
            this.updateSettings();
          },
        },

        zoom: {
          change: function (delta, point) {
            const oldScale = App.state.zoom;
            const newScale = Math.max(0.1, Math.min(5, oldScale + delta));
            if (newScale === oldScale) return;
            this.apply(newScale);
            if (point) {
              const ct = document.getElementById("scrollContainer");
              const factor = newScale / oldScale;
              ct.scrollLeft = (ct.scrollLeft + point.x) * factor - point.x;
              ct.scrollTop = (ct.scrollTop + point.y) * factor - point.y;
            }
          },

          autoFit: function () {
            const ct = document.getElementById("scrollContainer");
            const isLabelDesign = App.state.paperType === "label" && App.state.label.mode === "design";
            const maxScale = isLabelDesign ? 5.0 : 1.2;
            const scale = Math.min(maxScale, (ct.clientWidth - 60) / App.state.baseWidth, (ct.clientHeight - 60) / App.state.baseHeight);
            this.apply(scale);
            setTimeout(() => {
              const mt = parseFloat(document.getElementById("zoomViewport").style.marginTop) || 40;
              const h = App.state.baseHeight * scale;
              const w = App.state.baseWidth * scale;
              ct.scrollTop = (h + mt + 20 - ct.clientHeight) / 2;
              ct.scrollLeft = (w - ct.clientWidth) / 2 + 30;
            }, 0);
          },

          apply: function (scale) {
            App.state.zoom = scale;
            const w = Math.round(App.state.baseWidth * scale);
            const h = Math.round(App.state.baseHeight * scale);
            App.canvas
              .setDimensions({
                width: w,
                height: h,
              })
              .setZoom(scale);
            const vp = document.getElementById("zoomViewport");
            const ct = document.getElementById("scrollContainer");
            if (vp && ct) {
              vp.style.width = w + "px";
              vp.style.height = h + "px";
              const mt = Math.max(40, (ct.clientHeight - h) / 2);
              vp.style.marginTop = mt + "px";
            }

            document.getElementById("zoomPercent").innerText = Math.round(scale * 100) + "%";
            App.canvas.requestRenderAll();
            App.ruler.draw();
          },
        },

        events: {
          initEvents: function () {
            const container = document.getElementById("scrollContainer");
            const canvasWrap = document.getElementById("canvasWrapper");
            let startX = 0,
              startY = 0,
              scrollLeft = 0,
              scrollTop = 0;
            let dragOrigin = null,
              isDragThresholdPassed = false;
            const updateSelectionQueue = (e) => {
              if (App.state.isReplacingObject) return;
              const { selected, deselected } = e;
              if (selected) {
                selected.forEach((o) => {
                  if (!App.state.selectionQueue.includes(o)) {
                    App.state.selectionQueue.push(o);
                  }

                  const isLocked = o.lockMovementX;
                  const isDynamic = o.isDynamicDate || o.isDynamicPageNum || o.isSerialNumber || (o.dataBinding && o.dataBinding.type === "variable");
	                  const canEditVariable = !!(o.batchInstanceId || App.batch.state.activeInstanceId);
	                  o.set("editable", !isLocked && (!isDynamic || canEditVariable));
	                  if (
	                    App.state.paperType === "label" &&
	                    App.state.label.mode === "preview" &&
	                    o.batchInstanceId
	                  ) {
	                    App.batch.state.activeInstanceId = o.batchInstanceId;
	                    App.batch.ensureLabelHistory(o.batchInstanceId);
	                  }
                });
              }
              if (deselected)
                deselected.forEach((o) => {
                  const idx = App.state.selectionQueue.indexOf(o);
                  if (idx > -1) App.state.selectionQueue.splice(idx, 1);
                });
              App.ui.updateInspector();
	              App.batch.updateUI();
            };
            const handleLiveTransform = (e) => {
              const t = e.target;
              if (e.transform?.action === "scale" && t.isTable) t.__tableScaling = true;
              if (["i-text", "textbox", "text"].includes(t.type) && !t.isParagraph && e.transform?.action === "scale") {
                if (Math.abs(t.scaleX - t.scaleY) < 0.01 && Math.abs(t.scaleX - 1) > 0.001) {
                  const newSize = t.fontSize * t.scaleX;
                  t.set({
                    fontSize: newSize,
                    scaleX: 1,
                    scaleY: 1,
                  });
                  if (t.type === "textbox") t.width *= t.scaleX;
                  const propSize = document.getElementById("propSize");
                  if (propSize) propSize.value = Utils.px2pt(newSize);
                }
              }

              if (!this._uiUpdateRaf) {
                this._uiUpdateRaf = requestAnimationFrame(() => {
                  App.ui.updateGeo(null, null, t);
                  this._uiUpdateRaf = null;
                });
              }

              if (dragOrigin && !isDragThresholdPassed && e.transform?.action === "drag") {
                if (Math.abs(t.left - dragOrigin.left) > 3 || Math.abs(t.top - dragOrigin.top) > 3) isDragThresholdPassed = true;
                else
                  t.set({
                    left: dragOrigin.left,
                    top: dragOrigin.top,
                  });
              }
            };
            const handleObjectModified = (e) => {
              const t = e.target;
              if (!t) return;
              if (t.isTable && t.__tableScaling) {
                t.__tableScaling = false;
                App.tableEditor.normalizeScaledTable(t);
              }
              if (t.isBarcode && t.barcodeConfig) {
                if (Math.abs(t.scaleX - 1) > 0.01 || Math.abs(t.scaleY - 1) > 0.01) {
                  App.barcode.handleResize(t);
                  return;
                }
              }

              if (t.isSmartRect) {
                const finalW = t.width * t.scaleX;
                const finalH = t.height * t.scaleY;
                if (Math.abs(t.scaleX - 1) > 0.001 || Math.abs(t.scaleY - 1) > 0.001) {
                    t.set({
                        width: finalW,
                        height: finalH,
                        scaleX: 1,
                        scaleY: 1
                    });
                    App.tools.updateSmartCorner('refresh');
                    App.ui.updateInspector(); 
                    return;
                }
              }

              if (t.type === "textbox") {
                const finalW = Math.round(t.width * t.scaleX);
                const finalH = Math.round(t.height * t.scaleY);
	                t.__batchManualWidth = true;
	                t.__batchManualHeight = true;
                if (t.isParagraph) {
                  const width = Math.max(finalW, 50);
                  if (t.paragraphSizeMode === "auto") {
                    t.set({
                      width,
                      scaleX: 1,
                      scaleY: 1,
                    });
                  } else {
                    const height = Math.max(finalH, 20);
                    t.set({
                      width,
                      height,
                      fixedWidth: width,
                      fixedHeight: height,
                      scaleX: 1,
                      scaleY: 1,
                    });
                  }
                  t.initDimensions();
                } else {
                  const finalFontSize = t.fontSize * t.scaleY;
                  t.set({
                    width: Math.max(finalW, 50),
                    fontSize: finalFontSize,
                    scaleX: 1,
                    scaleY: 1,
                  });
                  if (finalH > t.height) t.set("height", finalH);
                  t.__manualHeight = finalH;
                }
                t.setCoords();
              }
              App.ui.updateInspector();
              App.canvas.requestRenderAll();
            };
            App.canvas.on({
              "mouse:down": (opt) => {
                const target = opt.target;
                const isAlt = opt.e.altKey;
                if (target && !isAlt && !target.isGrid) {
                  dragOrigin = {
                    left: target.left,
                    top: target.top,
                  };
                  isDragThresholdPassed = false;
                } else {
                  dragOrigin = null;
                }

                if (!target || target.isGrid) {
                  if (isAlt) {
                    App.state.isPanning = false;
                    App.canvas.selection = true;
                    App.canvas.defaultCursor = "default";
                  } else {
                    App.state.isPanning = true;
                    App.canvas.selection = false;
                    startX = opt.e.clientX;
                    startY = opt.e.clientY;
                    scrollLeft = container.scrollLeft;
                    scrollTop = container.scrollTop;
                    App.canvas.setCursor("grabbing");
                  }
                }
              },
              "mouse:up": () => {
                dragOrigin = null;
                isDragThresholdPassed = false;
                if (App.state.isPanning) {
                  App.state.isPanning = false;
                  App.canvas.selection = true;
                  App.canvas.defaultCursor = "default";
                  App.canvas.setCursor("default");
                }
              },
              "mouse:dblclick": (opt) => {
                if (opt.target && opt.target.isTable) App.tableEditor.open(opt.target);
              },
              "selection:created": updateSelectionQueue,
              "selection:updated": updateSelectionQueue,
              "selection:cleared": () => {
                if (App.state.isReplacingObject) return;
                App.state.selectionQueue = [];
                App.ui.updateInspector();
              },

              "text:editing:entered": (e) => {
                App.formatPainter.exit();
                const t = e.target;
                if (t.syncMode === "ref" && t.refId) {
                  const parent = App.content.findObjectBySharedId(t.refId);
                  if (parent && parent.rawContent !== undefined) {
                    t.text = String(parent.rawContent);
                  } else {
                    t.text = t.rawContent !== undefined ? String(t.rawContent) : t.text;
                  }
                } else if (t.rawContent !== undefined) {
                  t.text = String(t.rawContent);
                }

                if (t.hiddenTextarea) t.hiddenTextarea.value = t.text;
                App.canvas.requestRenderAll();
              },

              "text:editing:exited": (e) => {
                const t = e.target;
                t.rawContent = t.text;
                App.content.setRawContent(t, t.text);
                App.ui.updateInspector();
                App.history.saveState();
              },

              "object:moving": handleLiveTransform,
              "object:scaling": handleLiveTransform,
              "object:rotating": handleLiveTransform,
              "object:resizing": handleLiveTransform,
              "object:modified": handleObjectModified,
            });
            const painterSurface = App.canvas.wrapperEl || App.canvas.upperCanvasEl;
            if (painterSurface && !painterSurface.__formatPainterBound) {
              painterSurface.__formatPainterBound = true;
              painterSurface.addEventListener("mousedown", (event) => App.formatPainter.handleCanvasMouseDown(event), true);
            }
            if (!document.__formatPainterEscBound) {
              document.__formatPainterEscBound = true;
              document.addEventListener(
                "keydown",
                (event) => {
                  if (event.key !== "Escape" || !App.formatPainter.isActive()) return;
                  event.preventDefault();
                  event.stopImmediatePropagation();
                  App.formatPainter.exit();
                },
                true,
              );
            }
            document.addEventListener(
              "mousemove",
              (e) => {
                if (App.state.isPanning) {
                  e.preventDefault();
                  container.scrollLeft = scrollLeft - (e.clientX - startX);
                  container.scrollTop = scrollTop - (e.clientY - startY);
                }
              },
              {
                passive: false,
              },
            );
            container.addEventListener(
              "wheel",
              (e) => {
                if (e.ctrlKey || e.metaKey || !App.state.isPanning) {
                  e.preventDefault();
                  e.stopPropagation();
                  const rect = container.getBoundingClientRect();
                  App.zoom.change(e.deltaY > 0 ? -0.1 : 0.1, {
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                  });
                }
              },
              {
                passive: false,
              },
            );
            container.addEventListener("mousedown", (e) => {
              if (["scrollContainer", "zoomViewport", "canvasWrapper"].includes(e.target.id) && App.canvas.getActiveObject()) {
                App.canvas.discardActiveObject();
                App.canvas.requestRenderAll();
                App.ui.updateInspector();
              }
            });
            container.addEventListener(
              "scroll",
              Utils.throttle(() => App.ruler.draw(), 10),
            );
            window.addEventListener(
              "resize",
              Utils.throttle(() => App.zoom.autoFit(), 200),
            );
            const fieldListContainer = document.getElementById("dsFieldList");
            if (fieldListContainer) {
              fieldListContainer.addEventListener("dragstart", (e) => {
                const target = e.target.closest("li");
                if (target && target.dataset.field) {
                  const data = {
                    sheet: target.dataset.sheet,
                    field: target.dataset.field,
                  };
                  e.dataTransfer.setData("application/paper-field", JSON.stringify(data));
                  e.dataTransfer.effectAllowed = "copy";
                }
              });
            }

            canvasWrap.addEventListener("dragover", (e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "copy";
            });
            canvasWrap.addEventListener("drop", (e) => {
              e.preventDefault();
              const rawData = e.dataTransfer.getData("application/paper-field");
              if (!rawData) return;
              try {
                const { sheet, field } = JSON.parse(rawData);
                const rect = App.canvas.getElement().getBoundingClientRect();
                const zoom = App.canvas.getZoom();
                const x = (e.clientX - rect.left) / zoom;
                const y = (e.clientY - rect.top) / zoom;
                let initialText = field;
                const ds = App.state.dataSource;
                if (ds.isActive && ds.data.length > 0) {
                  const row = ds.data[App.dataSource._currentVirtual().rowIndex];
                  const val = row[field];
                  if (val !== undefined && val !== null) initialText = String(val);
                }

                const textObj = new fabric.Textbox(initialText, {
                  left: x,
                  top: y,
                  width: Utils.mm2px(40),
                  fontSize: Utils.pt2px(20),
                  fontFamily: "SourceHanSansCN",
                  fill: "#000000",
                  originX: "left",
                  originY: "top",
                  splitByGrapheme: false,
                  keepWordsIntact: true,
                  lockScalingFlip: true,
                  minWidth: 20,
                });
                textObj.dataBinding = {
                  type: "variable",
                  sheet,
                  field,
                };
                App.tools._addToCanvas(textObj);
                App.dataSource.refreshBindingState();
              } catch (err) {
                console.error("Drop error", err);
              }
            });
            const bindInput = (id, handler) => {
              const el = document.getElementById(id);
              if (el) {
                el.onchange = function () {
                  handler.call(this);
                };
              }
            };
            bindInput("imgUpload", function () {
              App.tools.handleImageUpload(this);
            });
            bindInput("projectImportInput", function () {
              const file = this.files?.[0];
              this.value = "";
              App.io.loadProject(file);
            });
            bindInput("templatePackImportInput", function () {
              App.templates.importLocal(this.files);
              this.value = "";
            });
            bindInput("imgReplaceInput", function () {
              App.tools.replaceActiveImage(this);
            });
            document.addEventListener("paste", (e) => {
              const target = e.target;
              const isEditable =
                target?.isContentEditable ||
                ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName);
              if (isEditable) return;
              if (App.ui && typeof App.ui.isInteractionBusy === "function" && App.ui.isInteractionBusy()) {
                e.preventDefault();
                App.ui.notifyInteractionBusy();
                return;
              }

              const clipboardData = e.clipboardData;
              const items = Array.from(clipboardData?.items || []);
              const imageItem = items.find(
                (item) => item.kind === "file" && item.type.startsWith("image/"),
              );
              const imageFile =
                imageItem?.getAsFile() ||
                Array.from(clipboardData?.files || []).find((file) => file.type.startsWith("image/"));

              if (imageFile) {
                e.preventDefault();
                App.tools.handleImageFile(imageFile);
                return;
              }

              if (App.state.clipboard) {
                e.preventDefault();
                App.io.paste();
              }
            });
            const bindModalClose = (id) => {
              const el = document.getElementById(id);
              if (el) {
                el.addEventListener("click", (e) => {
                  if (e.target === el) App.ui.hideModal(id);
                });
              }
            };
            bindModalClose("welcomeModal");
            bindModalClose("sponsorModal");
            bindModalClose("pngExportModal");
            bindModalClose("findReplaceModal");
            bindModalClose("helpModal");
            bindModalClose("permissionModal");
            bindModalClose("tableModal");
            bindModalClose("printRowsModal");
            // Esc / 背景点击 都走 close 事件，统一在这里做状态清理
            document.getElementById("printRowsModal")?.addEventListener("close", () => App.dataSource._resetPrintRowsState());
            document.getElementById("tableModal")?.addEventListener("close", () => App.tableEditor?._resetTableState?.());
            document.addEventListener("fullscreenchange", () => {
              const icon = document.getElementById("fsIcon");
              if (icon) {
                icon.className = `ph ph-corners-${document.fullscreenElement ? "in" : "out"} text-lg`;
              }
              setTimeout(() => {
                App.zoom.autoFit();
                App.ruler.init();
              }, 100);
            });
            window.addEventListener("beforeunload", (e) => {
              App.draft.flush();
              if (App.state.hasUnsavedChanges) {
                e.preventDefault();
                e.returnValue = "未保存更改";
                return "未保存更改";
              }
            });
            window.addEventListener("pagehide", () => {
              App.draft.flush();
            });
            document.addEventListener("visibilitychange", () => {
              if (document.hidden) App.draft.flush();
            });
          },

          initHotkeys: function () {
            const isInput = () => ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName) || document.activeElement?.contentEditable === "true";
            const blockIfBusy = (e) => {
              if (!App.ui || typeof App.ui.isInteractionBusy !== "function" || !App.ui.isInteractionBusy()) return false;
              e.preventDefault();
              App.ui.notifyInteractionBusy();
              return true;
            };
            hotkeys("ctrl+z,command+z", (e) => {
              if (!isInput()) {
                e.preventDefault();
                if (blockIfBusy(e)) return;
                App.history.undo();
              }
            });
            hotkeys("ctrl+l,command+l", (e) => {
              e.preventDefault();
              if (blockIfBusy(e)) return;
              App.tools.toggleLock();
            });
            hotkeys("ctrl+y,command+y", (e) => {
              if (!isInput()) {
                e.preventDefault();
                if (blockIfBusy(e)) return;
                App.history.redo();
              }
            });
            hotkeys("ctrl+s,command+s", (e) => {
              e.preventDefault();
              if (blockIfBusy(e)) return;
              App.io.saveProject();
            });
            hotkeys("ctrl+o,command+o", (e) => {
              e.preventDefault();
              if (blockIfBusy(e)) return;
              document.getElementById("projectImportInput").click();
            });
            hotkeys("ctrl+p,command+p", (e) => {
              e.preventDefault();
              if (blockIfBusy(e)) return;
              App.io.print();
            });
            hotkeys("ctrl+f,command+f", (e) => {
              if (!isInput()) {
                e.preventDefault();
                if (blockIfBusy(e)) return;
                App.findReplace.open();
              }
            });
            hotkeys("ctrl+a,command+a", (e) => {
              if (!isInput()) {
                e.preventDefault();
                if (blockIfBusy(e)) return;
                App.tools.selectAll();
              }
            });
            hotkeys("esc", (e) => {
              // 原生 dialog 自行处理 Esc（cancel + close 事件），这里不再重复处理
              if (document.querySelector("dialog[open]")) return;
              if (App.formatPainter.isActive()) {
                e.preventDefault();
                App.formatPainter.exit();
                return;
              }
              if (App.state.drawMode) {
                e.preventDefault();
                App.tools.exitDraw();
              }
            });
            hotkeys("del,backspace", (e) => {
              if (!isInput()) {
                e.preventDefault();
                if (blockIfBusy(e)) return;
                App.tools.deleteActive();
              }
            });
            hotkeys("ctrl+c,command+c", (e) => {
              if (window.getSelection().toString().length > 0) {
                return;
              }

              if (!isInput() && App.canvas.getActiveObject()) {
                e.preventDefault();
                if (blockIfBusy(e)) return;
                App.io.copy();
              }
            });
            hotkeys("up,down,left,right", (e, h) => {
              if (!isInput() && App.canvas.getActiveObject()) {
                e.preventDefault();
                if (blockIfBusy(e)) return;
                App.tools.nudge(h.key);
              }
            });
            hotkeys("ctrl+g,command+g", (e) => {
              e.preventDefault();
              if (blockIfBusy(e)) return;
              App.tools.group();
            });
            hotkeys("ctrl+shift+g,command+shift+g", (e) => {
              e.preventDefault();
              if (blockIfBusy(e)) return;
              App.tools.ungroup();
            });
            hotkeys("ctrl+d,command+d", (e) => {
              if (!isInput() && App.canvas.getActiveObject()) {
                e.preventDefault();
                if (blockIfBusy(e)) return;
                App.tools.duplicateActive();
              }
            });
            hotkeys("ctrl+shift+],command+shift+]", (e) => {
              if (!isInput() && App.canvas.getActiveObject()) {
                e.preventDefault();
                if (blockIfBusy(e)) return;
                App.tools.bringToFront();
              }
            });
            hotkeys("ctrl+shift+[,command+shift+[", (e) => {
              if (!isInput() && App.canvas.getActiveObject()) {
                e.preventDefault();
                if (blockIfBusy(e)) return;
                App.tools.sendToBack();
              }
            });
          },
        },

        loadLocalFonts: async function () {
          if (App.state.localFontsLoaded || !window.queryLocalFonts) return;
          try {
            App.state.localFontsLoaded = true;
            const fonts = await App.fontManager.queryLocalFonts();
            const sortedFonts = fonts.sort((a, b) => {
              if (a.family === b.family) {
                return a.fullName.localeCompare(b.fullName);
              }
              return a.family.localeCompare(b.family);
            });
            if (!document.getElementById("local-fonts-style")) {
              const style = document.createElement("style");
              style.id = "local-fonts-style";
              let cssText = "";
              for (const f of sortedFonts) {
                cssText += `@font-face { font-family: "${f.postscriptName}"; src: local("${f.postscriptName}"), local("${f.fullName}"); }\n`;
              }
              style.textContent = cssText;
              document.head.appendChild(style);
              setTimeout(() => {
                if (App.canvas) App.canvas.requestRenderAll();
              }, 100);
            }

            const targetIds = ["propFont", "floatFontFamily", "frFontFrom", "frFontTo"];
            targetIds.forEach((id) => {
              const select = document.getElementById(id);
              if (!select) return;
              const seen = new Set([...select.options].map((o) => o.value));
              if (!seen.has("---sep---")) select.add(new Option("--- 本地系统字体 ---", "---sep---", true, true));
              for (const f of sortedFonts) {
                if (!seen.has(f.postscriptName)) {
                  seen.add(f.postscriptName);
                  const opt = new Option(f.fullName, f.postscriptName);
                  opt.style.fontFamily = `"${f.postscriptName}"`;
                  select.add(opt);
                }
              }

              if (typeof FontPicker !== 'undefined') FontPicker.refresh(select);
            });
          } catch (e) {
            console.warn("Font Access Error", e);
            App.state.localFontsLoaded = false;
          }
        },

        tools: {
          _getCenter: () => ({
            left: App.state.baseWidth / 2,
            top: App.state.baseHeight / 2,
          }),

          _addToCanvas: function (obj) {
            App.formatPainter.exit();
            this.exitDraw();
            App.canvas.add(obj);
            App.canvas.setActiveObject(obj);
            App.canvas.requestRenderAll();
            App.ui.updateLayerList();
            App.history.saveState();
          },

          addText: function () {
            this._addToCanvas(
              new fabric.IText("双击编辑文本", {
                ...this._getCenter(),
                fontSize: Utils.pt2px(20),
                fontFamily: "SourceHanSansCN",
                fill: "#000000",
                originY: "center",
                originX: "left",
                textAlign: "left",
                prefix: "",
                suffix: "",
                splitByGrapheme: false,
                keepWordsIntact: true,
              }),
            );
          },

          addParagraph: function () {
            const w = App.state.baseWidth - Utils.mm2px(50);
            const h = Utils.mm2px(40);
            const fs = Utils.pt2px(20);
            const textbox = new fabric.Textbox("在此输入段落文本...\n支持自动换行。", {
              left: 100,
              top: 100,
              width: w,
              height: h,
              fontSize: fs,
              fontFamily: "SourceHanSansCN",
              fill: "#000000",
              splitByGrapheme: false,
              keepWordsIntact: true,
              lockScalingFlip: true,
              minWidth: 50,
              isParagraph: true,
              paragraphSizeMode: "fixed",
              paragraphOverflow: "overflow",
              textVAlign: "top",
              fixedWidth: w,
              fixedHeight: h,
              baseFontSize: fs,
              objectCaching: false,
            });
            const ctrl = textbox.controls;
            ctrl.ml.actionHandler = ctrl.mr.actionHandler = fabric.controlsUtils.scalingX;
            ctrl.mt.actionHandler = ctrl.mb.actionHandler = fabric.controlsUtils.scalingY;
            textbox.on("editing:exited", function () {
              this.initDimensions();
              App.canvas.requestRenderAll();
              App.ui.updateInspector();
            });
            textbox.on("changed", function () {
              this.initDimensions();
              App.canvas.requestRenderAll();
            });
            this._addToCanvas(textbox);
          },

          addDate: function () {
            const cfg = App.paper.getSettings();
            const isDyn = App.state.dataSource.isActive || App.state.paperType === "label";
            const opts = isDyn
              ? {
                  text: "时间预览",
                  left: App.state.baseWidth / 2,
                  top: App.state.baseHeight - Utils.mm2px(20),
                  originX: "center",
                  font: "SourceHanSansCN",
                  fill: "#000000",
                  size: 12,
                  editable: false,
                }
              : {
                  text: "____年__月__日",

                  left: App.state.baseWidth - cfg.marginRight,
                  top: Math.max(Utils.mm2px(5), cfg.marginTop - 35),
                  originX: "right",
                  font: "SourceHanSansCN",
                  fill: "#000000",
                  size: 14,
                  editable: true,
                };
            const obj = new fabric.IText(opts.text, {
              left: opts.left,
              top: opts.top,
              originX: opts.originX,
              originY: "center",
              fontSize: Utils.pt2px(opts.size),
              fontFamily: opts.font,
              fill: opts.fill,
              editable: opts.editable,
            });
            if (isDyn) {
              obj.isDynamicDate = true;
              obj.dateConfig = {
                showDate: true,
                showTime: true,
                dateFormat: "YYYY-MM-DD",
                timeFormat: "HH:mm:ss",
                offsetDays: 0,
                offsetMinutes: 0,
              };
              obj.set("text", Utils.formatDate(new Date(), null, obj.dateConfig));
            }

            this._addToCanvas(obj);
            App.ui.updateInspector();
          },

          addCopyNum: function () {
            const virt = App.dataSource._currentVirtual();
            const preview = App.dataSource._formatPageNum({ format: "{copy} / {copies}", startFrom: 1 }, {
              page: App.state.currentDataIndex || 0,
              total: App.dataSource.calculateTotalPages(),
              copy: virt.copyIndex,
              copies: virt.copies,
            });
            const copyObj = new fabric.IText(preview, {
              left: App.state.baseWidth / 2,
              top: App.state.baseHeight - Utils.mm2px(20),
              fontSize: Utils.pt2px(20),
              fontFamily: "SourceHanSansCN",
              fill: "#000000",
              originX: "center",
              originY: "center",
              editable: false,
            });
            copyObj.isDynamicPageNum = true;
            copyObj.pageConfig = {
              format: "{copy} / {copies}",
              startFrom: 1,
            };
            copyObj.rawContent = preview;

            this._addToCanvas(copyObj);
            App.ui.updateInspector();
          },

          addPageNum: function () {
            const pageConfig = { format: "第 {page} 页", startFrom: 1 };
            const virt = App.dataSource._currentVirtual();
            const preview = App.dataSource._formatPageNum(pageConfig, {
              page: App.state.currentDataIndex || 0,
              total: App.dataSource.calculateTotalPages(),
              copy: virt.copyIndex,
              copies: virt.copies,
            });
            const pageObj = new fabric.IText(preview, {
              left: App.state.baseWidth / 2,
              top: App.state.baseHeight - Utils.mm2px(20),
              fontSize: Utils.pt2px(20),
              fontFamily: "SourceHanSansCN",
              fill: "#000000",
              originX: "center",
              originY: "center",
              editable: false,
            });
            // 页码始终是动态对象，后续加载数据或生成序列页面时仍可自动更新。
            pageObj.isDynamicPageNum = true;
            pageObj.pageConfig = pageConfig;
            pageObj.rawContent = preview;

            this._addToCanvas(pageObj);
            App.ui.updateInspector();
          },

          addLine: function () {
            const cfg = App.paper.getSettings();
            const contentWidth = App.state.baseWidth - cfg.marginLeft - cfg.marginRight;
            this._addToCanvas(
              new fabric.Line([0, 0, contentWidth, 0], {
                left: App.state.baseWidth / 2,
                top: App.state.baseHeight / 2,
                stroke: cfg.gridColor,
                strokeWidth: 2,
                originX: "center",
                originY: "center",
              }),
            );
          },

          addShape: function (type) {
            const comm = {
              ...this._getCenter(),
              fill: App.paper.getSettings().gridColor,
              strokeWidth: 0,
              originX: "center",
              originY: "center",
            };
            let obj;
            if (type === "rect")
              obj = new fabric.Rect({
                ...comm,
                width: 100,
                height: 100,
              });
            else if (type === "circle")
              obj = new fabric.Circle({
                ...comm,
                radius: 50,
              });
            else if (type === "triangle")
              obj = new fabric.Triangle({
                ...comm,
                width: 100,
                height: 100,
              });
            else if (type === "diamond") {
              const w = 100;
              const h = 100;
              const points = [
                { x: w / 2, y: 0 },
                { x: w, y: h / 2 },
                { x: w / 2, y: h },
                { x: 0, y: h / 2 },
              ];
              obj = new fabric.Polygon(points, {
                ...comm,
                width: w,
                height: h,
                fill: comm.fill,
              });
            } else if (type === "star") {
              const pts = [];
              for (let i = 0; i < 10; i++) {
                const r = i % 2 === 0 ? 50 : 19.1;
                const a = (Math.PI * i) / 5 - Math.PI / 2;
                pts.push({
                  x: Math.cos(a) * r,
                  y: Math.sin(a) * r,
                });
              }
              obj = new fabric.Polygon(pts, {
                ...comm,
                fill: comm.fill,
              });
            }
            if (obj) this._addToCanvas(obj);
          },

          toggleDraw: function () {
            if (!App.state.drawMode) App.formatPainter.exit();
            this._setDrawMode(!App.state.drawMode);
          },

          _setDrawMode: function (on) {
            const canvas = App.canvas;
            App.state.drawMode = on;
            if (on) {
              canvas.discardActiveObject();
              canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
              this._applyDrawSettings();
              const colorInput = document.getElementById("drawColor");
              if (colorInput) colorInput.value = App.state.drawColor;
              this._syncDrawWidthUI();
              if (!this._drawPathHook) {
                this._drawPathHook = true;
                canvas.on("path:created", () => {
                  App.ui.updateLayerList();
                  App.canvas.requestRenderAll();
                });
              }
            }
            canvas.isDrawingMode = on;
            canvas.skipTargetFind = on;
            canvas.selection = !on;
            const btn = document.getElementById("btnDraw");
            if (btn) btn.classList.toggle("active", on);
            const opts = document.getElementById("drawOptions");
            if (opts) opts.style.display = on ? "flex" : "none";
            canvas.requestRenderAll();
          },

          exitDraw: function () {
            if (App.state.drawMode) this._setDrawMode(false);
          },

          setDrawColor: function (value) {
            App.state.drawColor = value || "#000000";
            if (App.state.drawMode) this._applyDrawSettings();
          },

          setDrawWidth: function (value) {
            const customInput = document.getElementById("drawWidthCustom");
            if (value === "custom") {
              if (customInput) {
                customInput.classList.remove("hidden");
                customInput.focus();
                customInput.select();
              }
              return;
            }
            if (customInput) customInput.classList.add("hidden");
            const w = Math.max(0.5, parseFloat(value) || 3);
            App.state.drawWidth = w;
            if (App.state.drawMode) this._applyDrawSettings();
          },

          setDrawWidthCustom: function (value) {
            const w = Math.max(0.5, parseFloat(value) || 3);
            App.state.drawWidth = w;
            if (App.state.drawMode) this._applyDrawSettings();
          },

          _applyDrawSettings: function () {
            const brush = App.canvas.freeDrawingBrush;
            if (!brush) return;
            brush.color = App.state.drawColor;
            brush.width = App.state.drawWidth;
          },

          _syncDrawWidthUI: function () {
            const sel = document.getElementById("drawWidth");
            const num = document.getElementById("drawWidthCustom");
            if (!sel || !num) return;
            const v = String(App.state.drawWidth);
            const hasPreset = Array.from(sel.options).some((o) => o.value === v);
            if (hasPreset) {
              sel.value = v;
              num.classList.add("hidden");
            } else {
              sel.value = "custom";
              num.value = App.state.drawWidth;
              num.classList.remove("hidden");
            }
          },

          handleImageUpload: function (input) {
            const file = input.files?.[0];
            input.value = "";
            if (file) this.handleImageFile(file);
          },

          handleImageFile: function (file) {
            if (!file || !file.type?.startsWith("image/")) {
              return Utils.toast("剪贴板中没有可导入的图片", "error");
            }

            const reader = new FileReader();
            reader.onerror = () => Utils.toast("读取图片失败", "error");
            reader.onload = (e) =>
              fabric.Image.fromURL(e.target.result, (img) => {
                const canvasW = App.state.baseWidth;
                const canvasH = App.state.baseHeight;
                const targetW = canvasW * 0.8;
                const targetH = canvasH * 0.8;
                const scaleX = targetW / img.width;
                const scaleY = targetH / img.height;
                const scale = Math.min(scaleX, scaleY);
                img.scale(scale);
                img.set({
                  left: canvasW / 2,
                  top: canvasH / 2,
                  originX: "center",
                  originY: "center",
                });
                this._addToCanvas(img);
              });
            reader.readAsDataURL(file);
          },
          addSerialNumber: function () {
            const hasDataSource = App.state.dataSource.isActive || App.state.paperType === "label";
            const serialObj = new fabric.IText("1", {
              left: App.state.baseWidth / 2,
              top: App.state.baseHeight / 2,
              fontSize: Utils.pt2px(20),
              fontFamily: "SourceHanSansCN",
              fill: "#000000",
              originX: "center",
              originY: "center",
              editable: false,
            });
            serialObj.isSerialNumber = true;
            serialObj.serialConfig = {
              startValue: "1",
              step: 1,
              repeat: 1,
              changeType: "increment",
              generateCount: hasDataSource ? 1 : 10,
              showTotal: false,
              totalMode: "count",
              totalSeparator: "/",
            };
            this._addToCanvas(serialObj);
            App.ui.updateInspector();
          },

          _calculateSerialNumber: function (config, index) {
            const cyclePosition = Math.floor(index / config.repeat);
            const startStr = String(config.startValue);
            const regex = /(\d+)(?=\D*$)/;
            const match = startStr.match(regex);
            if (!match) return startStr;
            const originalNumStr = match[0];
            const startNum = parseInt(originalNumStr, 10);
            const padLen = originalNumStr.length;
            const limit = Math.pow(10, padLen);
            let currentNum;
            if (config.changeType === "increment") {
              currentNum = startNum + cyclePosition * config.step;
            } else {
              let rawNum = startNum - cyclePosition * config.step;
              currentNum = ((rawNum % limit) + limit) % limit;
            }
            const currentNumStr = String(currentNum).padStart(padLen, "0");
            return startStr.replace(regex, currentNumStr);
          },

          // 标签模式的序列总数来自实际标签项（数据行、份数、打印记录选择之后的展开结果），
          // 不再读取该模式下隐藏且不参与分页的 generateCount。其他纸张返回 null，保持原行为。
          _getLabelSerialRenderContext: function (labelItems) {
            if (App.state.paperType !== "label") return null;
            const items = Array.isArray(labelItems) ? labelItems : App.dataSource.getLabelItems();
            const lastItem = items.length ? items[items.length - 1] : null;
            return {
              items,
              totalCount: Math.max(1, items.length),
              lastIndex: lastItem ? Math.max(0, Number(lastItem.rowIndex) || 0) : 0,
            };
          },

          _formatSerialNumber: function (config, index, serialContext) {
            const serialNumber = this._calculateSerialNumber(config, index);
            if (!config.showTotal) return serialNumber;
            const total = this._serialTotalValue(config, serialContext);
            return serialNumber + (config.totalSeparator || "/") + total;
          },

          _serialTotalValue: function (config, serialContext) {
            if (config.totalMode === "endValue") {
              const endIndex = serialContext ? serialContext.lastIndex : Math.max((config.generateCount || 1) - 1, 0);
              return this._calculateSerialNumber(config, Math.max(endIndex, 0));
            }
            if (serialContext) return serialContext.totalCount;
            return config.generateCount;
          },

          // 把新的序列规则应用到当前可见的标签克隆，保留选中状态，避免输入时逐字符全量重排。
          _refreshLabelSerialObjects: function (templateId, config, serialContext) {
            const tasks = [];
            const instances = App.batch?.state?.instances || [];
            App.canvas.getObjects().forEach((obj) => {
              if (!obj || !obj.isSerialNumber) return;
              if ((obj.templateObjectId || obj.id) !== templateId) return;
              const instance = instances.find((item) => item.id === obj.batchInstanceId);
              if (!instance) return;
              obj.serialConfig = JSON.parse(JSON.stringify(config));
              obj.rawContent = this._formatSerialNumber(obj.serialConfig, instance.source?.rowIndex || 0, serialContext);
              const task = App.content.render(obj);
              if (task && typeof task.then === "function") tasks.push(task);
            });
            return Promise.all(tasks).catch((error) => console.warn("标签序列刷新失败", error));
          },

          replaceActiveImage: function (input) {
            if (!input.files || !input.files[0]) return;
            const file = input.files[0];
            let act = App.canvas.getActiveObject();
            let isBgMode = false;
            if (!act && App.state.editingBackground && App.canvas.backgroundImage) {
              act = App.canvas.backgroundImage;
              isBgMode = true;
            }

            if (!act || (act.type !== "image" && !isBgMode)) {
              input.value = "";
              return Utils.toast("请先选中图片", "error");
            }

            if (isBgMode && App.state.paperType === "label" && App.state.label.mode === "preview") {
              App.label.enterDesign();
              act = App.canvas.backgroundImage;
            }

            const onImageUpdated = (imgObj) => {
              if (isBgMode) {
                const w = App.state.baseWidth;
                const h = App.state.baseHeight;
                // 原逻辑看似是 scaleX/scaleY 直接拉伸适配，或者按比例。

                imgObj.scaleX = w / imgObj.width;
                imgObj.scaleY = h / imgObj.height;
                imgObj.left = w / 2;
                imgObj.top = h / 2;
                imgObj.originX = "center";
                imgObj.originY = "center";
                Utils.toast("背景已更新");
              } else {
                Utils.toast("图片已替换");
              }
            };
            if (isBgMode && !act) {
              const reader = new FileReader();
              reader.onload = (e) => {
                fabric.Image.fromURL(e.target.result, (img) => {
                  App.canvas.setBackgroundImage(img, () => {
                    onImageUpdated(img);
                    App.state.editingBackground = true;
                    App.ui.updateInspector();
                    App.history.saveState();
                  });
                });
              };
              reader.readAsDataURL(file);
            } else {
              this._updateImageSrc(act, file, onImageUpdated);
            }

            input.value = "";
          },

          setAsBackground: function () {
            const act = App.canvas.getActiveObject();
            if (act && act.type === "image") {
              App.canvas.setBackgroundImage(
                act,
                () => {
                  App.canvas.remove(act);
                  if (App.canvas.backgroundImage) {
                    App.canvas.backgroundImage.printBackground = true;
                  }

                  App.canvas.requestRenderAll();
                  App.state.editingBackground = true;
                  App.ui.updateInspector();
                  App.history.saveState();
                  Utils.toast("已设为背景");
                },
                {
                  ...act.toObject(["originX", "originY", "left", "top", "scaleX", "scaleY", "angle", "opacity"]),
                },
              );
            } else Utils.toast("请先选中一张图片", "error");
          },

          togglePrintBackground: function (checked) {
            if (App.canvas.backgroundImage) {
              App.canvas.backgroundImage.printBackground = checked;
              App.history.saveState();
            }
          },
          fillPaper: function () {
            const act = App.canvas.getActiveObject();
            if (!act || act.type !== "image") return Utils.toast("请先选中一张图片", "error");
            const w = App.state.baseWidth;
            const h = App.state.baseHeight;
            act.set({
              angle: 0,
              left: w / 2,
              top: h / 2,
              originX: "center",
              originY: "center",
              scaleX: w / act.width,
              scaleY: h / act.height,
            });
            act.setCoords();
            App.canvas.requestRenderAll();
            App.ui.updateInspector();
            App.history.saveState();
          },

          deleteActive: function () {
            const act = App.canvas.getActiveObject();
            if (!act) return;
            if (act.type === "activeSelection") {
              const objects = act.getObjects();
              const toDelete = objects.filter((o) => !o.lockMovementX);
              const lockedCount = objects.length - toDelete.length;
              if (toDelete.length > 0) {
                toDelete.forEach((o) => App.canvas.remove(o));
                if (lockedCount > 0) Utils.toast(`已删除 ${toDelete.length} 个对象，${lockedCount} 个锁定对象被保留`);
              } else {
                Utils.toast("所选对象全部已锁定，无法删除", "error");
              }
              App.canvas.discardActiveObject();
            } else {
              if (act.lockMovementX) {
                Utils.toast("对象已锁定，无法删除", "error");
                return;
              }

              App.canvas.remove(act);
              App.canvas.discardActiveObject();
            }

            App.ui.updateLayerList();
            App.ui.updateInspector();
            App.history.saveState();
          },

          selectAll: function () {
            this.exitDraw();
            const objects = App.canvas.getObjects().filter((obj) => {
              return !obj.isGrid && obj.visible !== false && obj.selectable !== false && obj.evented !== false;
            });

            if (!objects.length) {
              App.canvas.discardActiveObject();
              App.canvas.requestRenderAll();
              App.ui.updateInspector();
              return;
            }

            const selection = objects.length === 1 ? objects[0] : new fabric.ActiveSelection(objects, { canvas: App.canvas });
            App.canvas.setActiveObject(selection);
            App.canvas.requestRenderAll();
            App.ui.updateInspector();
            App.ui.updateLayerList();
          },

          nudge: function (dir) {
            const act = App.canvas.getActiveObject();
            if (!act) return;
            if (dir === "up") act.top -= 2;
            else if (dir === "down") act.top += 2;
            if (dir === "left") act.left -= 2;
            else if (dir === "right") act.left += 2;
            act.setCoords();
            App.canvas.requestRenderAll();
            App.ui.updateGeo(null, null, act);
          },

          duplicateActive: function () {
            const act = App.canvas.getActiveObject();
            if (!act) return;
            act.clone((c) => {
              App.canvas.discardActiveObject();
              c.set({
                left: c.left + 20,
                top: c.top + 20,
                evented: true,
              });
              if (c.dataBinding) {
                c.dataBinding = JSON.parse(JSON.stringify(c.dataBinding));
              }
              if (c.dateConfig) c.dateConfig = JSON.parse(JSON.stringify(c.dateConfig));
              if (c.serialConfig) c.serialConfig = JSON.parse(JSON.stringify(c.serialConfig));
              if (c.barcodeConfig) c.barcodeConfig = JSON.parse(JSON.stringify(c.barcodeConfig));
              if (c.syncMode === "share" && c.sharedId) {
                c.syncMode = "ref";
                Utils.toast("已粘贴为引用对象");
              }
              if (c.isTable && c.tableData) {
                c.tableData = JSON.parse(JSON.stringify(c.tableData));
              }
              if (c.isSmartRect && c.cornerConfig) {
                c.cornerConfig = JSON.parse(JSON.stringify(c.cornerConfig));
              }
              if (c.type === "activeSelection") {
                c.canvas = App.canvas;
                c.forEachObject((o) => {
                  if (o.syncMode === "share" && o.sharedId) {
                    o.syncMode = "ref";
                  }
                  App.canvas.add(o);
                });
                c.setCoords();
              } else {
                App.canvas.add(c);
              }
              App.canvas.setActiveObject(c);
              if (c.syncMode === "ref" && c.sharedId) {
                App.ui.applyRefId(c.sharedId);
              }
              App.canvas.requestRenderAll();
              App.ui.updateLayerList();
              App.ui.updateInspector();
              App.history.saveState();
            }, CUSTOM_PROPS);
          },

          bringToFront: function () {
            const act = App.canvas.getActiveObject();
            if (!act) return;
            act.bringToFront();
            App.canvas.requestRenderAll();
            App.ui.updateLayerList();
            App.ui.updateInspector();
            App.history.saveState();
          },

          sendToBack: function () {
            const act = App.canvas.getActiveObject();
            if (!act) return;
            act.sendToBack();
            App.canvas.requestRenderAll();
            App.ui.updateLayerList();
            App.ui.updateInspector();
            App.history.saveState();
          },

          updateSmartCorner: function (key, value) {
            const act = App.canvas.getActiveObject();
            if (!act || (act.type !== "rect" && !act.isSmartRect)) return;
            let cfg = act.cornerConfig || {
              tl: 0,
              tr: 0,
              bl: 0,
              br: 0,
              style: "round",
            };
            if (key !== "refresh") {
              if (key === "all") {
                const v = parseInt(value) || 0;
                cfg.tl = cfg.tr = cfg.bl = cfg.br = v;
                ["tl", "tr", "bl", "br"].forEach((k) => (document.getElementById("corner" + k.toUpperCase()).value = v));
                document.getElementById("masterRadiusVal").innerText = v;
              } else if (key === "style") cfg.style = value;
              else cfg[key] = parseInt(value) || 0;
            }

            const currentScaleX = act.scaleX || 1;
            const currentScaleY = act.scaleY || 1;
            const finalW = act.width * currentScaleX;
            const finalH = act.height * currentScaleY;
            const pathData = Utils.generateSmartRectPath(finalW, finalH, cfg, cfg.style);
            const center = act.getCenterPoint();
            const safeProps = act.toObject(["fill", "stroke", "strokeWidth", "opacity", "angle", "strokeDashArray", "strokeLineCap", "strokeLineJoin", "shadow", "globalCompositeOperation"]);
            const propsToRemove = ["type", "width", "height", "scaleX", "scaleY", "left", "top", "path", "pathOffset"];
            propsToRemove.forEach((prop) => delete safeProps[prop]);
            const newObj = new fabric.Path(pathData, {
              ...safeProps,
              isSmartRect: true,
              cornerConfig: cfg,
              width: finalW,  
              height: finalH, 
              scaleX: 1,      
              scaleY: 1,      
              originX: "center",
              originY: "center",
              left: center.x,
              top: center.y,
            });
            const idx = App.canvas.getObjects().indexOf(act);
            App.canvas.discardActiveObject();
            App.canvas.remove(act);
            App.canvas.insertAt(newObj, idx, true);
            App.canvas.setActiveObject(newObj);
            App.canvas.requestRenderAll();
            App.ui.updateInspector();
            App.history.saveState();
          },
          rotate: function (delta) {
            const act = App.canvas.getActiveObject();
            if (!act) return;
            let newAngle = (act.angle || 0) + delta;
            newAngle = newAngle % 360;
            act.rotate(newAngle);
            act.setCoords();
            App.canvas.requestRenderAll();
            App.ui.updateGeo("angle", newAngle);
            App.history.saveState();
            App.ui.updateInspector();
          },
          flip: function (dir) {
            const act = App.canvas.getActiveObject();
            if (!act) return;
            const prop = dir === "x" ? "flipX" : "flipY";
            if (act.type === "activeSelection") {
              const grp = act.toGroup();
              grp.set(prop, !grp[prop]);
              App.canvas.setActiveObject(grp.toActiveSelection());
            } else act.set(prop, !act[prop]);
            App.canvas.requestRenderAll();
            App.history.saveState();
          },
          addBarcode: async function () {
            const config = {
              ...App.barcode.defaults,
            };
            try {
              const obj = await App.barcode.createOrUpdate(null, config);
              this._addToCanvas(obj);
            } catch (e) {
              Utils.toast("创建条码失败: " + e.message, "error");
            }
          },
          group: function () {
            const act = App.canvas.getActiveObject();
            if (!act || act.type !== "activeSelection") return;
            act.toGroup();
            App.canvas.requestRenderAll();
            App.ui.updateLayerList();
            App.ui.updateInspector();
            App.history.saveState();
          },

          ungroup: function () {
            const act = App.canvas.getActiveObject();
            if (!act || act.type !== "group") return;
            if (act.isTable || act.isBarcode) {
              Utils.toast("特殊组件无法解组", "info");
              return;
            }

            act.toActiveSelection();
            App.canvas.requestRenderAll();
            App.ui.updateLayerList();
            App.ui.updateInspector();
            App.history.saveState();
          },
          toggleLock: function () {
            const act = App.canvas.getActiveObject();
            if (!act) return;
            const isLocked = act.lockMovementX;
            const newState = !isLocked;
            const setLockState = (obj, state) => {
              obj.lockMovementX = state;
              obj.lockMovementY = state;
              obj.lockRotation = state;
              obj.lockScalingX = state;
              obj.lockScalingY = state;
              obj.hasControls = !state;
              obj.selectable = true;
              obj.hoverCursor = state ? "not-allowed" : "move";
              if (["i-text", "textbox", "text"].includes(obj.type)) {
                const isDynamic = obj.isDynamicDate || obj.isDynamicPageNum || obj.isSerialNumber || (obj.dataBinding && obj.dataBinding.type === "variable");
                const canEditVariable = !!(obj.batchInstanceId || App.batch.state.activeInstanceId);
                obj.set("editable", !state && (!isDynamic || canEditVariable));
              }
            };
            if (act.type === "activeSelection") {
              act.forEachObject((o) => setLockState(o, newState));
              setLockState(act, newState);
            } else {
              setLockState(act, newState);
            }

            App.canvas.requestRenderAll();
            App.ui.updateInspector();
            App.history.saveState();
            Utils.toast(newState ? "对象已锁定" : "对象已解锁");
          },
          _updateImageSrc: function (fabricObj, file, callback) {
            const reader = new FileReader();
            reader.onerror = () => {
              const name = file && file.name ? `“${file.name}”` : "";
              Utils.toast(`读取图片${name}失败，请重新选择图片`, "error");
            };
            reader.onload = (e) => {
              fabricObj.setSrc(e.target.result, () => {
                if (fabricObj.__imageNoticeKey && App.ui && App.ui.clearNotice) {
                  App.ui.clearNotice(fabricObj.__imageNoticeKey);
                  fabricObj.__imageNoticeKey = "";
                }
                if (callback) callback(fabricObj);
                fabricObj.setCoords();
                App.canvas.requestRenderAll();
                App.ui.updateInspector();
                App.history.saveState();
              });
            };
            reader.readAsDataURL(file);
          },
        },

        tableEditor: {
          state: {
            rows: 3,
            cols: 3,
            colWidths: [100, 100, 100],
            rowHeights: [44, 44, 44],
            data: [],
            selected: [],
            resizing: null,
            resizeIndex: -1,
            resizeStartVal: 0,
            resizeStartSize: 0,
            isSelecting: false,
            selectAnchor: null,
            editingTarget: null,
            zoom: 1, 
          },
          els: {},

          init: function () {
            this.cacheDom();
            this.attachEvents();
          },

          cacheDom: function () {
            const get = (id) => document.getElementById(id);
            this.els = {
              modal: get("tableModal"),
              gridBody: get("tableGridBody"),
              wrapper: get("tableWrapper"),
              editArea: get("tableEditArea"),
              floatMenu: get("tableFloatMenu"),
              insertBtn: get("tableInsertBtn"),
              cancelBtn: get("tableCancelBtn"),
              
              floatFont: get("floatFontFamily"),
              floatSize: get("floatFontSize"),
              floatBold: get("floatBoldBtn"),
              floatBorderW: get("floatBorderWidth"),
              floatBorderC: get("floatBorderColorInput"),
              floatBorderInd: get("floatBorderColorInd"),
              floatBg: get("floatBgInput"),
              floatBgInd: get("floatBgIndicator"),
              floatText: get("floatTextInput"),
              floatTextInd: get("floatTextIndicator"),
              floatMerge: get("floatMergeBtn"),
              floatSplit: get("floatSplitBtn"),
              floatDataBindWrapper: get("floatDataBindWrapper"),
              floatDataBind: get("floatDataBind"),
              editorZoom: get("tableEditorZoom"),
              editorZoomVal: get("tableEditorZoomVal"),
              inputRows: get("tableEditorRowsInput"),
              inputCols: get("tableEditorColsInput"),
            };
          },

          attachEvents: function () {
            const e = this.els;
            if (!e.modal) return;
            e.insertBtn?.addEventListener("click", () => this.insertIntoCanvas());
            e.cancelBtn?.addEventListener("click", () => this.close());
            e.floatMerge?.addEventListener("click", () => this.mergeSelection());
            e.floatSplit?.addEventListener("click", () => this.splitSelection());
            e.floatBold?.addEventListener("click", () => this.toggleStyle("bold"));
            e.floatDataBind?.addEventListener("change", () => {
              this.applyDataBinding(e.floatDataBind.value);
            });
            const bindInput = (el, key, indicator) => {
              el?.addEventListener(el.tagName === "SELECT" ? "change" : "input", () => {
                const val = el.type === "number" ? parseFloat(el.value) : el.value;
                this.applyStyle({
                  [key]: val,
                });
                if (indicator) indicator.style.backgroundColor = el.value;
              });
            };
            bindInput(e.floatBg, "bg", e.floatBgInd);
            bindInput(e.floatText, "textColor", e.floatTextInd);
            bindInput(e.floatBorderC, "borderColor", e.floatBorderInd);
            bindInput(e.floatBorderW, "borderWidth");
            bindInput(e.floatSize, "fontSize");
            bindInput(e.floatFont, "fontFamily");
            if (e.gridBody) {
              e.gridBody.addEventListener("mousedown", (ev) => this.handleMouseDown(ev));
              e.gridBody.addEventListener("input", (ev) => this.handleCellInput(ev));
              e.gridBody.addEventListener("contextmenu", (ev) => ev.preventDefault());
            }

            document.addEventListener("mousemove", (ev) => this.handleMouseMove(ev));
            document.addEventListener("mouseup", () => this.handleMouseUp());
            e.editArea?.addEventListener("mousedown", (ev) => {
              if (ev.target === e.editArea) this.clearSelection();
            });
            if (e.inputRows) {
              e.inputRows.addEventListener("change", (ev) => {
                let val = parseInt(ev.target.value);
                if (val < 1) val = 1;
                this.resizeTable(val, this.state.cols);
              });
            }
            if (e.inputCols) {
              e.inputCols.addEventListener("change", (ev) => {
                let val = parseInt(ev.target.value);
                if (val < 1) val = 1;
                this.resizeTable(this.state.rows, val);
              });
            }
          },
          resizeTable: function (targetRows, targetCols) {
            const s = this.state;
            targetRows = Math.min(100, Math.max(1, targetRows));
            targetCols = Math.min(60, Math.max(1, targetCols));
            const oldRows = s.rows;
            const oldCols = s.cols;
            if (targetRows > oldRows) {
              for (let i = 0; i < targetRows - oldRows; i++) {
                s.data.push(
                  Array(s.cols)
                    .fill(null)
                    .map(() => this.createCell()),
                );
                s.rowHeights.push(44);
              }
            } else if (targetRows < oldRows) {
              s.data.length = targetRows;
              s.rowHeights.length = targetRows;
            }
            s.rows = targetRows;
            if (targetCols > oldCols) {
              s.data.forEach((row) => {
                for (let i = 0; i < targetCols - oldCols; i++) {
                  row.push(this.createCell());
                }
              });
              for (let i = 0; i < targetCols - oldCols; i++) {
                s.colWidths.push(100);
              }
            } else if (targetCols < oldCols) {
              s.data.forEach((row) => {
                row.length = targetCols;
              });
              s.colWidths.length = targetCols;
            }
            s.cols = targetCols;
            this.updateInputs();
            this.renderGrid();
          },
          updateInputs: function () {
            if (this.els.inputRows) this.els.inputRows.value = this.state.rows;
            if (this.els.inputCols) this.els.inputCols.value = this.state.cols;
          },
          setZoom: function (val) {
            const v = parseFloat(val);
            this.state.zoom = v;
            if (this.els.wrapper) {
              this.els.wrapper.style.transform = `scale(${v})`;
              this.els.wrapper.style.transformOrigin = "center top";
            }
            if (this.els.editorZoomVal) {
              this.els.editorZoomVal.innerText = Math.round(v * 100) + "%";
            }
            if (this.els.editorZoom) {
              this.els.editorZoom.value = v;
            }
            this.updateFloatMenu();
          },

          changeZoom: function (delta) {
            let newZoom = this.state.zoom + delta;
            newZoom = Math.max(0.5, Math.min(3, newZoom));
            this.setZoom(newZoom);
          },

          createCell: function () {
            return {
              text: "",
              bg: "transparent",
              textColor: "#000000",
              fontFamily: "SourceHanSansCN",
              fontSize: 14,
              align: "center",
              colspan: 1,
              rowspan: 1,
              hidden: false,
              bold: false,
              italic: false,
              borderWidth: 0.5,
              borderColor: "#666666",
              dataBinding: null,
              refId: null,
              syncMode: "none",
            };
          },
          applyDataBinding: function (val) {
            const cells = this.getSelectedCells();
            if (!cells.length) return;
            const ds = App.state.dataSource;
            let binding = null;
            let refId = null;
            let syncMode = "none";
            let previewText = "";
            if (val) {
              if (val.startsWith("ref:")) {
                refId = val.substring(4);
                syncMode = "ref";
                previewText = App.content.getSharedValue(refId) || `{${refId}}`;
              } else if (ds.isActive) {
                const [sheet, field] = val.split(":");
                binding = {
                  type: "variable",
                  sheet,
                  field,
                };
                if (ds.data.length > 0) {
                  const row = ds.data[App.dataSource._currentVirtual().rowIndex];
                  if (row) previewText = String(row[field] || "");
                } else {
                  previewText = `{${field}}`;
                }
              }
            }

            cells.forEach(({ cell }) => {
              cell.dataBinding = null;
              cell.refId = null;
              cell.syncMode = "none";
              if (syncMode === "ref") {
                cell.refId = refId;
                cell.syncMode = "ref";
                cell.text = previewText;
              } else if (binding) {
                cell.dataBinding = binding;
                cell.text = previewText;
              }
            });
            this.renderGrid();
          },
          open: function (target = null) {
            this.state.selected = [];
            this.setZoom(1);
            this.updateFloatMenu();
            if (target?.isTable && target.tableData) {
              this.state.editingTarget = target;
              const d = target.tableData;
              this.state.rows = d.rows;
              this.state.cols = d.cols;
              this.state.colWidths = d.colWidths || Array(d.cols).fill(d.cellWidth || 100);
              this.state.rowHeights = d.rowHeights || Array(d.rows).fill(d.cellHeight || 44);
              this.state.data = this.normalizeCells(d.cells);
              this.els.insertBtn.innerHTML = '<i class="ph ph-check-circle text-lg"></i> 更新表格';
            } else {
              this.state.editingTarget = null;
              this.resetData(3, 3);
              this.els.insertBtn.innerHTML = '<i class="ph ph-plus-circle text-lg"></i> 插入表格';
            }
            this.updateInputs();
            this.renderGrid();
            App.ui.showModal("tableModal");
          },

          _resetTableState: function () {
            this.clearSelection();
            this.state.editingTarget = null;
          },

          close: function () {
            App.ui.hideModal("tableModal");
            this._resetTableState();
          },

          resetData: function (rows, cols) {
            this.state.rows = rows;
            this.state.cols = cols;
            this.state.colWidths = Array(cols).fill(100);
            this.state.rowHeights = Array(rows).fill(44);
            this.state.data = Array(rows)
              .fill(null)
              .map(() =>
                Array(cols)
                  .fill(null)
                  .map(() => this.createCell()),
              );
          },

          addCR: function (type, pos) {
            const s = this.state;
            if (type === "row") {
              const newRow = Array(s.cols)
                .fill(null)
                .map(() => this.createCell());
              if (pos === "top") {
                s.data.unshift(newRow);
                s.rowHeights.unshift(44);
              } else {
                s.data.push(newRow);
                s.rowHeights.push(44);
              }
              s.rows++;
            } else {
              s.data.forEach((row) => {
                const cell = this.createCell();
                if (pos === "left") row.unshift(cell);
                else row.push(cell);
              });
              if (pos === "left") s.colWidths.unshift(100);
              else s.colWidths.push(100);
              s.cols++;
            }
            this.updateInputs();
            this.renderGrid();
          },

          deleteCR: function (type) {
            const sels = this.getSelectedCells();
            if (!sels.length) return Utils.toast("请先选择单元格", "error");
            const indices = new Set();
            sels.forEach((s) => indices.add(type === "row" ? s.row : s.col));
            const sortedIndices = Array.from(indices).sort((a, b) => b - a);
            if (type === "row" && this.state.rows - sortedIndices.length < 1) return Utils.toast("至少保留一行", "error");
            if (type === "col" && this.state.cols - sortedIndices.length < 1) return Utils.toast("至少保留一列", "error");
            if (type === "row") {
              sortedIndices.forEach((idx) => {
                this.state.data.splice(idx, 1);
                this.state.rowHeights.splice(idx, 1);
              });
              this.state.rows -= sortedIndices.length;
            } else {
              sortedIndices.forEach((idx) => {
                this.state.colWidths.splice(idx, 1);
                this.state.data.forEach((row) => row.splice(idx, 1));
              });
              this.state.cols -= sortedIndices.length;
            }
            this.clearSelection();
            this.updateInputs();
            this.renderGrid();
            Utils.toast(`已删除 ${sortedIndices.length} ${type === "row" ? "行" : "列"}`);
          },

          renderGrid: function () {
            const body = this.els.gridBody;
            if (!body) return;
            body.innerHTML = "";
            this.state.data.forEach((row, r) => {
              const tr = document.createElement("tr");
              row.forEach((cell, c) => {
                if (cell.hidden) return;
                const td = document.createElement("td");
                let w = 0,
                  h = 0;
                for (let i = 0; i < cell.colspan; i++) w += this.state.colWidths[c + i];
                for (let i = 0; i < cell.rowspan; i++) h += this.state.rowHeights[r + i];
                td.dataset.row = r;
                td.dataset.col = c;
                td.rowSpan = cell.rowspan;
                td.colSpan = cell.colspan;
                td.innerText = cell.text || "";
                td.contentEditable = true;
                Object.assign(td.style, {
                  backgroundColor: cell.bg,
                  color: cell.textColor,
                  textAlign: cell.align,
                  fontFamily: cell.fontFamily,
                  fontSize: cell.fontSize + "px",
                  fontWeight: cell.bold ? "bold" : "normal",
                  border: `${cell.borderWidth ?? 1}px solid ${cell.borderColor ?? "#cbd5e1"}`,
                  width: w + "px",
                  height: h + "px",
                  minWidth: "20px",
                });
                tr.appendChild(td);
              });
              body.appendChild(tr);
            });
            this.paintSelection();
          },

          handleMouseMove: function (e) {
            if (this.state.resizing) {
              e.preventDefault();
              const zoom = this.state.zoom || 1;
              const currentVal = this.state.resizing.includes("col") ? e.clientX : e.clientY;
              const startVal = this.state.resizeStartVal;
              // 如果是 left/top 边缘，鼠标向负方向移动时，尺寸应该增加，所以要反向计算
              let delta = (currentVal - startVal) / zoom;
              if (this.state.resizing === "col-left" || this.state.resizing === "row-top") {
                delta = -delta;
              }

              const newSize = Math.max(20, this.state.resizeStartSize + delta);
              if (this.state.resizing.includes("col")) {
                this.state.colWidths[this.state.resizeIndex] = newSize;
                const cells = this.els.gridBody.querySelectorAll(`td[data-col="${this.state.resizeIndex}"]`);
                cells.forEach((cell) => {
                  if (cell.style.display !== "none" && cell.colSpan === 1) {
                    cell.style.width = newSize + "px";
                  }
                });
              } else {
                this.state.rowHeights[this.state.resizeIndex] = newSize;
                const rows = this.els.gridBody.children;
                const targetRow = rows[this.state.resizeIndex];
                if (targetRow) {
                  Array.from(targetRow.children).forEach((cell) => {
                    if (cell.rowSpan === 1) {
                      cell.style.height = newSize + "px";
                    }
                  });
                }
              }
              return;
            }

            const td = e.target.closest("td");
            if (this.state.isSelecting && td && this.els.gridBody.contains(td)) {
              this.selectRange(this.state.selectAnchor, {
                r: +td.dataset.row,
                c: +td.dataset.col,
              });
              return;
            }

            if (!td || !this.els.gridBody.contains(td)) {
              document.body.style.cursor = "default";
              return;
            }

            const rect = td.getBoundingClientRect();
            const hitTest = 6;
            const onRight = Math.abs(e.clientX - rect.right) < hitTest;
            const onBottom = Math.abs(e.clientY - rect.bottom) < hitTest;
            const isFirstCol = parseInt(td.dataset.col) === 0;
            const isFirstRow = parseInt(td.dataset.row) === 0;
            const onLeft = isFirstCol && Math.abs(e.clientX - rect.left) < hitTest;
            const onTop = isFirstRow && Math.abs(e.clientY - rect.top) < hitTest;
            if (onRight || onLeft) {
              td.style.cursor = "col-resize";
              td.dataset.edge = onRight ? "right" : "left";
            } else if (onBottom || onTop) {
              td.style.cursor = "row-resize";
              td.dataset.edge = onBottom ? "bottom" : "top";
            } else {
              td.style.cursor = "text";
              delete td.dataset.edge;
            }
          },

          handleMouseDown: function (e) {
            const td = e.target.closest("td");
            if (!td || (e.button !== 0 && e.button !== 2)) return;
            const edge = td.dataset.edge;
            if (edge && e.button === 0) {
              e.preventDefault();
              let colIdx = parseInt(td.dataset.col);
              let rowIdx = parseInt(td.dataset.row);
              if (edge === "right") colIdx += (parseInt(td.colSpan) || 1) - 1;
              if (edge === "bottom") rowIdx += (parseInt(td.rowSpan) || 1) - 1;
              if (edge === "right" || edge === "left") {
                this.state.resizing = edge === "left" ? "col-left" : "col";
                this.state.resizeStartVal = e.clientX;
                this.state.resizeIndex = colIdx;
                this.state.resizeStartSize = this.state.colWidths[colIdx];
                document.body.style.cursor = "col-resize";
              } else {
                this.state.resizing = edge === "top" ? "row-top" : "row";
                this.state.resizeStartVal = e.clientY;
                this.state.resizeIndex = rowIdx;
                this.state.resizeStartSize = this.state.rowHeights[rowIdx];
                document.body.style.cursor = "row-resize";
              }
            } else {
              this.state.isSelecting = true;
              this.state.selectAnchor = {
                r: +td.dataset.row,
                c: +td.dataset.col,
              };
              this.selectRange(this.state.selectAnchor, this.state.selectAnchor);
            }
          },

          handleMouseUp: function () {
            if (this.state.resizing) {
              this.state.resizing = null;
              document.body.style.cursor = "default";
              this.renderGrid();
            }
            if (this.state.isSelecting) {
              this.state.isSelecting = false;
              this.updateFloatMenu();
            }
          },

          selectRange: function (start, end) {
            const minR = Math.min(start.r, end.r),
              maxR = Math.max(start.r, end.r);
            const minC = Math.min(start.c, end.c),
              maxC = Math.max(start.c, end.c);
            this.state.selected = [];
            for (let r = minR; r <= maxR; r++)
              for (let c = minC; c <= maxC; c++)
                this.state.selected.push({
                  row: r,
                  col: c,
                });
            this.paintSelection();
          },

          paintSelection: function () {
            const selMap = new Set(this.state.selected.map((s) => `${s.row},${s.col}`));
            this.els.gridBody.querySelectorAll("td").forEach((td) => td.classList.toggle("selected", selMap.has(`${td.dataset.row},${td.dataset.col}`)));
          },

          clearSelection: function () {
            this.state.selected = [];
            this.paintSelection();
            this.updateFloatMenu();
          },

          updateFloatMenu: function () {
            const menu = this.els.floatMenu;
            const ds = App.state.dataSource;
            const sharedKeys = App.content.getAvailableSharedIds();
            if (this.state.selected.length === 0) {
              menu.classList.add("hidden");
              return;
            }

            const selectedTds = this.els.gridBody.querySelectorAll("td.selected");
            if (selectedTds.length === 0) return;
            let minTop = Infinity,
              minLeft = Infinity,
              maxRight = -Infinity;
            selectedTds.forEach((td) => {
              const r = td.getBoundingClientRect();
              if (r.top < minTop) minTop = r.top;
              if (r.left < minLeft) minLeft = r.left;
              if (r.right > maxRight) maxRight = r.right;
            });
            const containerRect = this.els.editArea.getBoundingClientRect();
            menu.style.top = minTop - containerRect.top + this.els.editArea.scrollTop + "px";
            menu.style.left = minLeft + (maxRight - minLeft) / 2 - containerRect.left + this.els.editArea.scrollLeft + "px";
            menu.classList.remove("hidden");
            const isSingleSelection = this.state.selected.length === 1;
            const hasDataSource = ds.isActive && ds.headers.length > 0;
            const hasSharedVars = sharedKeys.length > 0;
            const bindWrapper = this.els.floatDataBindWrapper;
            const bindSelect = this.els.floatDataBind;
            if (isSingleSelection && (hasDataSource || hasSharedVars) && bindWrapper && bindSelect) {
              bindWrapper.classList.remove("hidden");
              const cellData = this.getSelectedCells()[0].cell;
              const currentSheet = ds.currentSheet;
              bindSelect.innerHTML = '<option value="">不绑定数据</option>';
              if (hasDataSource) {
                ds.headers.forEach((header) => {
                  const optionValue = `${currentSheet}:${header}`;
                  const opt = document.createElement("option");
                  opt.value = optionValue;
                  opt.innerText = header;
                  if (cellData.dataBinding && cellData.dataBinding.sheet === currentSheet && cellData.dataBinding.field === header) {
                    opt.selected = true;
                  }
                  groupExcel.appendChild(opt);
                });
                bindSelect.appendChild(groupExcel);
              }

              if (hasSharedVars) {
                const groupShared = document.createElement("optgroup");
                groupShared.label = "共享字段";
                sharedKeys.forEach((key) => {
                  const optionValue = `ref:${key}`;
                  const opt = document.createElement("option");
                  opt.value = optionValue;
                  opt.innerText = key;
                  if (cellData.syncMode === "ref" && cellData.refId === key) {
                    opt.selected = true;
                  }
                  groupShared.appendChild(opt);
                });
                bindSelect.appendChild(groupShared);
              }
            } else if (bindWrapper) {
              bindWrapper.classList.add("hidden");
            }

            const firstCell = this.getSelectedCells()[0]?.cell;
            if (firstCell) {
              const sync = (el, val, ind) => {
                if (!el) return;
                if (el.type === "color" || el.hasAttribute("data-coloris")) {
                  el.value = val === "transparent" || val === "rgba(0, 0, 0, 0)" ? "#ffffff" : val;
                } else {
                  el.value = val;
                }

                if (ind) {
                  ind.style.backgroundColor = val;
                  ind.style.boxShadow = !val || val === "transparent" || val === "#ffffff" ? "inset 0 0 0 1px #cbd5e1" : "none";
                }
              };
              sync(this.els.floatBg, firstCell.bg, this.els.floatBgInd);
              sync(this.els.floatText, firstCell.textColor, this.els.floatTextInd);
              sync(this.els.floatBorderC, firstCell.borderColor, this.els.floatBorderInd);
              if (this.els.floatBorderW) this.els.floatBorderW.value = firstCell.borderWidth;
              if (this.els.floatSize) this.els.floatSize.value = firstCell.fontSize;
              if (this.els.floatFont) {
                this.els.floatFont.value = firstCell.fontFamily;
                if (typeof FontPicker !== 'undefined') FontPicker.setValue(this.els.floatFont, firstCell.fontFamily);
              }
              if (this.els.floatBold) {
                this.els.floatBold.classList.toggle("text-slate-900", !!firstCell.bold);
                this.els.floatBold.classList.toggle("bg-gray-100", !!firstCell.bold);
              }
            }
          },

          handleCellInput: function (e) {
            const td = e.target;
            const cell = this.state.data[td.dataset.row]?.[td.dataset.col];
            if (cell) cell.text = td.innerText;
          },
          getSelectedCells: function () {
            return this.state.selected
              .map((p) => ({
                ...p,
                cell: this.state.data[p.row]?.[p.col],
              }))
              .filter((i) => i.cell && !i.cell.hidden);
          },
          applyStyle: function (updates) {
            this.getSelectedCells().forEach(({ cell }) => Object.assign(cell, updates));
            this.renderGrid();
          },
          toggleStyle: function (key) {
            const cells = this.getSelectedCells();
            if (!cells.length) return;
            const val = !cells[0].cell[key];
            cells.forEach(({ cell }) => (cell[key] = val));
            this.renderGrid();
          },

          mergeSelection: function () {
            const cells = this.getSelectedCells();
            if (cells.length < 2) return Utils.toast("请选择至少两个单元格", "error");
            const rows = cells.map((c) => c.row),
              cols = cells.map((c) => c.col);
            const minRow = Math.min(...rows),
              maxRow = Math.max(...rows),
              minCol = Math.min(...cols),
              maxCol = Math.max(...cols);
            if ((maxRow - minRow + 1) * (maxCol - minCol + 1) !== cells.length) return Utils.toast("请选择矩形区域", "error");
            if (cells.some(({ cell }) => cell.rowspan > 1 || cell.colspan > 1)) return Utils.toast("区域含已合并单元格", "error");
            const base = this.state.data[minRow][minCol];
            let mergedText = base.text;
            cells.forEach((c, idx) => {
              if (idx > 0 && c.cell.text.trim()) mergedText += " " + c.cell.text;
            });
            base.text = mergedText;
            base.rowspan = maxRow - minRow + 1;
            base.colspan = maxCol - minCol + 1;
            for (let r = minRow; r <= maxRow; r++) {
              for (let c = minCol; c <= maxCol; c++) {
                if (r === minRow && c === minCol) continue;
                this.state.data[r][c].hidden = true;
                this.state.data[r][c].text = "";
              }
            }
            this.state.selected = [
              {
                row: minRow,
                col: minCol,
              },
            ];
            this.renderGrid();
            this.updateFloatMenu();
          },

          splitSelection: function () {
            const target = this.getSelectedCells()[0];
            if (!target || (target.cell.rowspan === 1 && target.cell.colspan === 1)) return;
            const { row, col } = target;
            const cell = target.cell;
            const maxRow = row + cell.rowspan - 1;
            const maxCol = col + cell.colspan - 1;
            cell.rowspan = 1;
            cell.colspan = 1;
            for (let r = row; r <= maxRow; r++) for (let c = col; c <= maxCol; c++) if (r !== row || c !== col) this.state.data[r][c] = this.createCell();
            this.state.selected = [
              {
                row,
                col,
              },
            ];
            this.renderGrid();
            this.updateFloatMenu();
          },

          normalizeCells: function (cells) {
            return cells
              ? cells.map((row) =>
                  row.map((c) => ({
                    ...this.createCell(),
                    ...c,
                  })),
                )
              : [];
          },

          insertIntoCanvas: function () {
            if (!App.canvas) return;
            const config = {
              rows: this.state.rows,
              cols: this.state.cols,
              colWidths: [...this.state.colWidths],
              rowHeights: [...this.state.rowHeights],
              cells: JSON.parse(JSON.stringify(this.state.data)),
            };
            if (!this.state.editingTarget && App.state.paperType === "label" && App.state.label.mode === "design") {
              const totalW = config.colWidths.reduce((a, b) => a + b, 0);
              const totalH = config.rowHeights.reduce((a, b) => a + b, 0);
              const targetW = App.state.baseWidth * 0.9;
              const targetH = App.state.baseHeight * 0.9;
              const scaleX = targetW / totalW;
              const scaleY = targetH / totalH;
              const scale = Math.min(scaleX, scaleY);
              if (scale !== 1) {
                config.colWidths = config.colWidths.map((w) => w * scale);
                config.rowHeights = config.rowHeights.map((h) => h * scale);
                config.cells.forEach((row) => {
                  row.forEach((cell) => {
                    if (cell.fontSize) {
                      cell.fontSize = Math.max(4, Math.round(cell.fontSize * scale * 10) / 10);
                    }
                    if (cell.borderWidth) {
                      cell.borderWidth = Math.max(0.1, cell.borderWidth * scale);
                    }
                  });
                });
              }
            }

            if (this.state.editingTarget) {
              this._replaceTableOnCanvas(this.state.editingTarget, config);
              Utils.toast("表格已更新");
            } else {
              App.tools._addToCanvas(this.buildFabricTable(config));
              Utils.toast("表格已插入");
            }
            if (App.dataSource) App.dataSource.refreshBindingState();
            this.close();
          },

          buildFabricTable: function (config) {
            const objs = [];
            const colAcc = [0];
            config.colWidths.forEach((w, i) => colAcc.push(colAcc[i] + w));
            const rowAcc = [0];
            config.rowHeights.forEach((h, i) => rowAcc.push(rowAcc[i] + h));
            const totalW = colAcc[colAcc.length - 1],
              totalH = rowAcc[rowAcc.length - 1];
            const offsetX = totalW / 2,
              offsetY = totalH / 2;
            for (let r = 0; r < config.rows; r++) {
              for (let c = 0; c < config.cols; c++) {
                const cell = config.cells[r][c];
                if (!cell || cell.hidden) continue;
                const cellW = colAcc[c + cell.colspan] - colAcc[c];
                const cellH = rowAcc[r + cell.rowspan] - rowAcc[r];
                const left = colAcc[c] + cellW / 2 - offsetX;
                const top = rowAcc[r] + cellH / 2 - offsetY;
                objs.push(
                  new fabric.Rect({
                    left,
                    top,
                    width: cellW,
                    height: cellH,
                    fill: cell.bg || "#ffffff",
                    stroke: cell.borderColor || "#000",
                    strokeWidth: cell.borderWidth ?? 1,
                    originX: "center",
                    originY: "center",
                  }),
                );
                if (cell.text && cell.text.trim()) {
                  const padding = Math.min(8, cellW * 0.15);
                  const textWidth = Math.max(0, cellW - padding);
                  objs.push(
                    new fabric.Textbox(cell.text, {
                      left,
                      top,
                      width: textWidth,
                      fontSize: cell.fontSize || 14,
                      fontFamily: cell.fontFamily || "SourceHanSerifCN-Bold",
                      fontWeight: cell.bold ? "bold" : "normal",
                      fontStyle: cell.italic ? "italic" : "normal",
                      fill: cell.textColor || "#000",
                      textAlign: cell.align || "center",
                      originX: "center",
                      originY: "center",
                      splitByGrapheme: false,
                      keepWordsIntact: true,
                      editable: false,
                    }),
                  );
                }
              }
            }
            objs.push(
              new fabric.Rect({
                left: 0,
                top: 0,
                width: totalW,
                height: totalH,
                fill: "transparent",
                strokeWidth: 0,
                originX: "center",
                originY: "center",
                excludeFromExport: true,
              }),
            );
            return new fabric.Group(objs, {
              left: App.state.baseWidth / 2,
              top: App.state.baseHeight / 2,
              originX: "center",
              originY: "center",
              isTable: true,
              tableData: config,
              lockScalingX: false,
              lockScalingY: false,
              hasControls: true,
              hasBorders: true,
              lockUniScaling: false,
            });
          },

          _replaceTableOnCanvas: function (target, data) {
            const center = target.getCenterPoint();
            const preserved = {
              angle: target.angle,
              scaleX: target.scaleX,
              scaleY: target.scaleY,
              opacity: target.opacity,
            };
            const newGroup = this.buildFabricTable(data);
	            newGroup.id = target.id || newGroup.id || App.batch._newId();
	            newGroup.batchInstanceId = target.batchInstanceId;
	            newGroup.templateObjectId = target.templateObjectId;
	            newGroup.batchLabelOrigin = target.batchLabelOrigin;
            newGroup.set({
              left: center.x,
              top: center.y,
              ...preserved,
            });
            const idx = App.canvas.getObjects().indexOf(target);
            // 替换期间锁定历史：避免“先移除旧表、再插入新表”的中间状态被当成两次模板编辑
            const wasHistoryLocked = App.history.locked;
            App.history.locked = true;
            try {
              App.canvas.remove(target);
              App.canvas.insertAt(newGroup, idx >= 0 ? idx : undefined, true);
            } finally {
              App.history.locked = wasHistoryLocked;
            }
            App.canvas.setActiveObject(newGroup);
            App.canvas.requestRenderAll();
            App.ui.updateLayerList();
            App.history.saveState();
            this.state.editingTarget = newGroup;
          },

          normalizeScaledTable: function (tableObj) {
            if (!tableObj?.isTable || !tableObj.tableData) return;
            const sX = tableObj.scaleX || 1;
            const sY = tableObj.scaleY || 1;
            if (Math.abs(sX - 1) < 0.001 && Math.abs(sY - 1) < 0.001) return;
            const d = JSON.parse(JSON.stringify(tableObj.tableData));
            if (!d.colWidths) d.colWidths = Array(d.cols).fill(d.cellWidth || 100);
            if (!d.rowHeights) d.rowHeights = Array(d.rows).fill(d.cellHeight || 44);
            d.colWidths = d.colWidths.map((w) => w * sX);
            d.rowHeights = d.rowHeights.map((h) => h * sY);
            if (d.cells)
              d.cells.forEach((row) =>
                row.forEach((cell) => {
                  if (cell && cell.fontSize) {
                    cell.fontSize = Math.max(4, Math.round(cell.fontSize * sX * 10) / 10);
                  }
                  if (cell.borderWidth) {
                    const rawWidth = cell.borderWidth * Math.min(sX, sY);
                    cell.borderWidth = Math.max(0.1, Math.round(rawWidth * 10) / 10);
                  }
                }),
              );
            tableObj.scaleX = 1;
            tableObj.scaleY = 1;
            this._replaceTableOnCanvas(tableObj, d);
          },
          updateActiveTableStyle: function (styleUpdates) {
            const act = App.canvas.getActiveObject();
            if (!act || !act.isTable || !act.tableData) return;
            act.tableData.cells.forEach((row) => {
              row.forEach((cell) => {
                Object.assign(cell, styleUpdates);
              });
            });
            const transform = act.toObject(["left", "top", "scaleX", "scaleY", "angle", "opacity", "originX", "originY"]);
            const newGroup = this.buildFabricTable(act.tableData);
            newGroup.set(transform);
            const idx = App.canvas.getObjects().indexOf(act);
            App.canvas.discardActiveObject();
            App.canvas.remove(act);
            App.canvas.insertAt(newGroup, idx, true);
            App.canvas.setActiveObject(newGroup);
            App.canvas.requestRenderAll();
            App.history.saveState();
          },
        },

        barcode: {
          defaults: {
            type: "code128",
            text: "12345678910",
            scaleX: 2,
            scaleY: 1,
            color: "#000000",
            includeText: true,
            textAlign: "center",
            barheight: 10,
            showText: true,
            ecc: "Q",
            fontSize: 10,
            textGap: 0,
          },

          errorIconPath: "./static/barcode-error.svg",

          // 记录已经实际生成到 Fabric 对象上的配置；序列化不会带上该 WeakMap，重新 loadFromJSON 后必然重新渲染。
          _renderedSignatures: new WeakMap(),
          configSignature: function (config) {
            try {
              return JSON.stringify(config);
            } catch (error) {
              return "";
            }
          },
          isRenderedConfig: function (obj, config) {
            if (!obj) return false;
            const signature = this.configSignature(config);
            return this._renderedSignatures.get(obj) === signature && this.configSignature(obj.barcodeConfig) === signature;
          },
          markRenderedConfig: function (obj, config) {
            if (obj) this._renderedSignatures.set(obj, this.configSignature(config));
          },

          is2DType: function (type) {
            return ["qrcode", "microqrcode", "datamatrix", "gs1datamatrix", "azteccode", "maxicode", "pdf417", "micropdf417", "hanxin", "dotcode", "gridmatrix"].includes(type);
          },

          generateSVG: function (config) {
            try {
              if (!config.text || String(config.text).trim() === "") throw new Error("数据为空");
              const is2D = this.is2DType(config.type);
              const opts = {
                bcid: config.type,
                text: config.text,
                scale: config.scaleX || 2,
                textxalign: config.textAlign || "center",
                barcolor: config.color.replace("#", ""),
                textcolor: config.color.replace("#", ""),
              };
              if (!is2D) {
                opts.height = parseInt(config.barheight) || 10;
                opts.includetext = config.showText;
                opts.textsize = parseInt(config.fontSize) || 10;
                opts.textyoffset = parseInt(config.textGap) || 0;
              }

              if (config.type === "qrcode" || config.type === "microqrcode") {
                opts.eclevel = config.ecc || "L";
              }

              const svg = bwipjs.toSVG(opts);
              return { svg, error: null };
            } catch (e) {
              return { svg: null, error: e.message };
            }
          },

          createErrorObj: function (targetObj, config, errorMsg) {
            return new Promise((resolve) => {
              fabric.loadSVGFromURL(this.errorIconPath, (objects, options) => {
                let errObj;
                if (!objects || objects.length === 0) {
                  errObj = new fabric.Textbox("ERROR", { width: 100, fontSize: 14, backgroundColor: "#fee2e2" });
                } else {
                  errObj = fabric.util.groupSVGElements(objects, options);
                }

                const safeConfig = JSON.parse(JSON.stringify(config));
                errObj.set({
                  isBarcode: true,
                  barcodeConfig: safeConfig,
                  originX: "center",
                  originY: "center",
                  lockUniScaling: false,
                });
                if (targetObj) {
                  errObj.set({
                    left: targetObj.left,
                    top: targetObj.top,
                    angle: targetObj.angle,
                    dataBinding: targetObj.dataBinding,
                    scaleX: targetObj.scaleX,
                    scaleY: targetObj.scaleY,
                  });
                } else {
                  const center = App.tools._getCenter();
                  errObj.set({ left: center.left, top: center.top });
                }
                this.markRenderedConfig(errObj, config);
                resolve(errObj);
              });
            });
          },

          createOrUpdate: async function (targetObj, config, shouldResetScale = false) {
            const res = this.generateSVG(config);
            if (res.error) return this.createErrorObj(targetObj, config, res.error);
            return new Promise((resolve) => {
              fabric.loadSVGFromString(res.svg, (objects, options) => {
                const loadedObj = fabric.util.groupSVGElements(objects, options);
                const commonProps = {
                  isBarcode: true,
                  barcodeConfig: JSON.parse(JSON.stringify(config)),
                  originX: "center",
                  originY: "center",
                  lockUniScaling: this.is2DType(config.type),
                };
                if (targetObj) {
                  loadedObj.set({
                    left: targetObj.left,
                    top: targetObj.top,
                    angle: targetObj.angle,
                    scaleX: shouldResetScale ? 1 : targetObj.scaleX,
                    scaleY: shouldResetScale ? 1 : targetObj.scaleY,
                  });
                  loadedObj.rawContent = targetObj.rawContent;
                  loadedObj.prefixRaw = targetObj.prefixRaw !== undefined ? targetObj.prefixRaw : targetObj.prefix || "";
                  loadedObj.suffixRaw = targetObj.suffixRaw !== undefined ? targetObj.suffixRaw : targetObj.suffix || "";
                  loadedObj.prefix = loadedObj.prefixRaw;
                  loadedObj.suffix = loadedObj.suffixRaw;
                  loadedObj.set({
                    dataBinding: targetObj.dataBinding,
                    sharedId: targetObj.sharedId,
                    refId: targetObj.refId,
                    syncMode: targetObj.syncMode,

                    isSerialNumber: targetObj.isSerialNumber,
                    serialConfig: targetObj.serialConfig,
                    isDynamicDate: targetObj.isDynamicDate,
                    dateConfig: targetObj.dateConfig,
                    isDynamicPageNum: targetObj.isDynamicPageNum,
                    pageConfig: targetObj.pageConfig,
                  });
                } else {
                  const center = App.tools._getCenter();
                  loadedObj.set({
                    left: center.left,
                    top: center.top,
                    rawContent: config.text,
                    prefixRaw: "",
                    suffixRaw: "",
                    prefix: "",
                    suffix: "",
                    syncMode: "none",
                  });
                }

                Object.assign(loadedObj, commonProps);
                this.markRenderedConfig(loadedObj, config);
                resolve(loadedObj);
              });
            });
          },

          handleResize: function (target) {
            const cfg = target.barcodeConfig;
            const is2D = this.is2DType(cfg.type);
            let newScaleX = (cfg.scaleX || 2) * target.scaleX;
            newScaleX = Math.max(1, Math.min(10, newScaleX));
            let newHeight = cfg.barheight;
            if (!is2D) {
              newHeight = (cfg.barheight || 10) * target.scaleY;
              newHeight = Math.max(1, Math.min(150, newHeight));
            } else {
            }

            cfg.scaleX = newScaleX;
            cfg.barheight = newHeight;
            this.createOrUpdate(target, cfg, true).then((newObj) => {
              App.ui._replaceObject(target, newObj);
              if (App.canvas.getActiveObject() === newObj) {
                const elH = document.getElementById("bcBarHeight");
                if (elH) elH.value = Math.round(newHeight);
              }
            });
          },

          toggleOptions: function (type) {
            const is2D = this.is2DType(type);
            document.getElementById("bc1DOptions").classList.toggle("hidden", is2D);
            const show2DPanel = type === "qrcode" || type === "microqrcode";
            document.getElementById("bc2DOptions").classList.toggle("hidden", !show2DPanel);
          },

          toggleSharedMode: function (isChecked) {
            const textArea = document.getElementById("bcText");
            const select = document.getElementById("bcSharedSelect");
            if (isChecked) {
              textArea.classList.add("hidden");
              select.classList.remove("hidden");
              App.ui.refreshSharedSelectForBarcode();
            } else {
              textArea.classList.remove("hidden");
              select.classList.add("hidden");
              const act = App.canvas.getActiveObject();
              if (act) textArea.value = act.rawContent || "";
            }
            this.applySettings();
          },
          applySettings: async function () {
            const act = App.canvas.getActiveObject();
            if (!act || !act.isBarcode) return;
            const getVal = (id) => document.getElementById(id).value;
            const getChk = (id) => document.getElementById(id).checked;
            const newVisualConfig = {
              type: getVal("bcType"),
              color: getVal("bcColor"),
              showText: getChk("bcShowText"),
              textAlign: getVal("bcTextAlign"),
              barheight: parseInt(getVal("bcBarHeight")) || 10,
              fontSize: parseInt(getVal("bcFontSize")) || 10,
              textGap: parseInt(getVal("bcTextGap")) || 0,
              ecc: getVal("bcEcc"),
              scaleX: act.barcodeConfig.scaleX || 2,
            };
            if (act.barcodeConfig.type !== newVisualConfig.type) {
              newVisualConfig.scaleX = 2;
            }

            act.barcodeConfig = { ...act.barcodeConfig, ...newVisualConfig };
            const useShared = getChk("bcUseShared");
            const isVariable = act.dataBinding && act.dataBinding.type === "variable";
            const isAuto = act.isSerialNumber || act.isDynamicDate || act.isDynamicPageNum;
            if (!isVariable && !isAuto) {
              if (useShared) {
                const refId = getVal("bcSharedSelect");
                if (refId) {
                  act.syncMode = "ref";
                  act.refId = refId;
                }
              } else {
                act.syncMode = "none";
                act.refId = null;
                act.rawContent = getVal("bcText");
              }
            }

            await App.content.render(act);
            this.toggleOptions(newVisualConfig.type);
            App.history.saveState();
          },
        },

        ui: {
          _notices: new Map(),

          // 持久错误与恢复入口。同一 key 只占一个位置，重试失败时原地更新，不堆积提示。
          setNotice: function (key, options = {}) {
            if (!key) return;
            const text = String(options.text || "");
            if (!text) return;
            const level = ["error", "warning", "info"].includes(options.level) ? options.level : "error";
            const actions = (Array.isArray(options.actions) ? options.actions : [])
              .filter((action) => action && action.label && typeof action.onClick === "function")
              .map((action) => ({ label: String(action.label), onClick: action.onClick, primary: !!action.primary }));
            const existing = this._notices.get(key);
            if (
              existing &&
              existing.text === text &&
              existing.level === level &&
              existing.actions.length === actions.length &&
              existing.actions.every((action, index) => action.label === actions[index].label && action.primary === actions[index].primary)
            ) {
              return;
            }
            this._notices.set(key, { key, text, level, actions, dismissible: options.dismissible !== false });
            this._renderNotices();
          },

          clearNotice: function (key) {
            if (this._notices.delete(key)) this._renderNotices();
          },

          clearNoticesByPrefix: function (prefix) {
            let changed = false;
            for (const key of Array.from(this._notices.keys())) {
              if (key.startsWith(prefix)) {
                this._notices.delete(key);
                changed = true;
              }
            }
            if (changed) this._renderNotices();
          },

          _renderNotices: function () {
            const container = document.getElementById("persistentNoticeContainer");
            if (!container) return;
            container.textContent = "";
            for (const notice of this._notices.values()) {
              const card = document.createElement("div");
              card.className = "notice-card notice-" + notice.level;
              card.dataset.noticeKey = notice.key;
              card.setAttribute("role", notice.level === "error" ? "alert" : "status");
              const icon = document.createElement("i");
              icon.className =
                "ph notice-icon " +
                (notice.level === "error" ? "ph-warning-circle" : notice.level === "warning" ? "ph-warning" : "ph-info");
              icon.setAttribute("aria-hidden", "true");
              const body = document.createElement("div");
              body.className = "notice-body";
              const text = document.createElement("p");
              text.className = "notice-text";
              text.textContent = notice.text;
              body.appendChild(text);
              if (notice.actions.length) {
                const actionBar = document.createElement("div");
                actionBar.className = "notice-actions";
                for (const action of notice.actions) {
                  const button = document.createElement("button");
                  button.type = "button";
                  button.className = "notice-action-btn" + (action.primary ? " notice-action-primary" : "");
                  button.textContent = action.label;
                  button.addEventListener("click", () => {
                    try {
                      const result = action.onClick();
                      if (result && typeof result.catch === "function") {
                        result.catch((error) => console.error("提示中的恢复操作失败", error));
                      }
                    } catch (error) {
                      console.error("提示中的恢复操作失败", error);
                    }
                  });
                  actionBar.appendChild(button);
                }
                body.appendChild(actionBar);
              }
              card.appendChild(icon);
              card.appendChild(body);
              if (notice.dismissible) {
                const dismiss = document.createElement("button");
                dismiss.type = "button";
                dismiss.className = "notice-dismiss";
                dismiss.setAttribute("aria-label", "关闭提示");
                dismiss.textContent = "×";
                dismiss.addEventListener("click", () => this.clearNotice(notice.key));
                card.appendChild(dismiss);
              }
              container.appendChild(card);
            }
          },

          isInteractionBusy: function () {
            return !!(
              App.io &&
              ((App.io.isOutputBusy && App.io.isOutputBusy()) || (App.io.isProjectLoading && App.io.isProjectLoading()))
            );
          },

          notifyInteractionBusy: function () {
            const loading = !!(App.io && App.io.isProjectLoading && App.io.isProjectLoading());
            Utils.toast(loading ? "项目正在加载，请稍候完成后再操作" : "输出任务进行中，请等待完成或先取消该任务", "warning");
          },

          _syncBusyButton: function (el, busy, reason) {
            if (!el) return;
            if (el.dataset.defaultTitle === undefined) el.dataset.defaultTitle = el.getAttribute("title") || "";
            if (busy) {
              el.disabled = true;
              el.title = reason;
              el.setAttribute("aria-disabled", "true");
            } else {
              el.disabled = false;
              if (el.dataset.defaultTitle) el.title = el.dataset.defaultTitle;
              else el.removeAttribute("title");
              el.removeAttribute("aria-disabled");
            }
          },

          _applyEditingBusyState: function (reason) {
            document.querySelectorAll(".tune-btn, .align-btn, .dist-btn").forEach((btn) => this._syncBusyButton(btn, true, reason));
            ["btnGroup", "btnUngroup", "btnLock", "btnUndo", "btnRedo"].forEach((id) =>
              this._syncBusyButton(document.getElementById(id), true, reason),
            );
          },

          _restoreEditingTitles: function () {
            const restore = (el) => {
              if (!el || el.dataset.defaultTitle === undefined) return;
              if (el.dataset.defaultTitle) el.title = el.dataset.defaultTitle;
              else el.removeAttribute("title");
              el.removeAttribute("aria-disabled");
            };
            document.querySelectorAll(".tune-btn, .align-btn, .dist-btn").forEach(restore);
            ["btnGroup", "btnUngroup", "btnLock", "btnUndo", "btnRedo"].forEach((id) => restore(document.getElementById(id)));
          },

          // 让按钮可用状态与真实任务、项目加载和数据源可用性保持一致，并在结束时恢复。
          updateOperationState: function () {
            const loading = !!(App.io && App.io.isProjectLoading && App.io.isProjectLoading());
            const task = App.io && App.io.getOutputTaskState ? App.io.getOutputTaskState() : { status: "idle" };
            const outputBusy = task.status === "running" || task.status === "cancelling";
            const unavailable = !!(App.state && App.state.dataSource && App.state.dataSource.isUnavailable);
            const busyReason = loading
              ? "项目正在加载，请稍候"
              : outputBusy
                ? "输出任务进行中，请等待完成或先取消"
                : "";
            const outputReason = busyReason || (unavailable ? "关联数据源不可用，请先重新读取或重新关联数据源" : "");
            ["printBtn", "exportMenuBtn", "exportPdfBtn", "exportPngBtn", "exportSvgBtn", "exportPngConfirmBtn"].forEach((id) => {
              const el = document.getElementById(id);
              if (!el) return;
              this._syncBusyButton(el, !!outputReason, outputReason);
              el.setAttribute("aria-disabled", outputReason ? "true" : "false");
            });
            if (busyReason) {
              this._applyEditingBusyState(busyReason);
              return;
            }
            this._restoreEditingTitles();
            if (App.history && typeof App.history.updateUI === "function") App.history.updateUI();
            if (typeof this.updateToolbarState === "function" && App.canvas && typeof App.canvas.getActiveObject === "function") {
              this.updateToolbarState();
            }
          },

          // 操作完成、失败或取消后的统一状态同步：工具栏、选区属性、图层、导航与任务按钮。
          syncAfterOperation: function () {
            this.updateOperationState();
            if (typeof this.updateLayerList === "function") this.updateLayerList();
            if (typeof this.updateInspector === "function") this.updateInspector();
            if (typeof this.updateToolbarState === "function" && App.canvas && typeof App.canvas.getActiveObject === "function") {
              this.updateToolbarState();
            }
            if (App.dataSource && typeof App.dataSource.updateNavUI === "function") App.dataSource.updateNavUI();
            if (App.batch && typeof App.batch.updateUI === "function") App.batch.updateUI();
          },

          setDataType: function (type) {
            const act = App.canvas.getActiveObject();
            if (!act || (!["i-text", "textbox", "text"].includes(act.type) && !act.isBarcode && act.type !== "image")) return;
            if (act.syncMode === "ref") {
              act.syncMode = "none";
              act.refId = null;
            }

            delete act.dataBinding;
            act.isSerialNumber = false;
            act.isDynamicDate = false;
            if (!act.isBarcode && act.type !== "image") act.set("editable", true);
            let newValue = null;
            if (type === "static") {
              newValue = act.rawContent || "";
            } else if (type === "variable") {
              const ds = App.state.dataSource;
              act.dataBinding = {
                type: "variable",
                sheet: ds.currentSheet || (ds.sheetNames.length ? ds.sheetNames[0] : ""),
                field: ds.headers.length ? ds.headers[0] : "",
              };
              if (!act.isBarcode && act.type !== "image" && !App.batch.state.activeInstanceId) act.set("editable", false);
              if (ds.isActive && ds.data.length > 0 && act.dataBinding.field) {
                const row = ds.data[App.dataSource._currentVirtual().rowIndex];
                newValue = row ? String(row[act.dataBinding.field] || "") : "";
              } else {
                newValue = act.dataBinding.field ? `{${act.dataBinding.field}}` : act.isBarcode ? "123456" : "变量预览";
              }
            } else if (type === "serial") {
              act.isSerialNumber = true;
              if (!act.serialConfig) {
                act.serialConfig = {
                  startValue: "1",
                  step: 1,
                  repeat: 1,
                  changeType: "increment",
                  generateCount: 10,
                  showTotal: false,
                  totalMode: "count",
                  totalSeparator: "/",
                };
              }
              if (!act.isBarcode && !App.batch.state.activeInstanceId) act.set("editable", false);
              newValue = App.tools._formatSerialNumber(
                act.serialConfig,
                App.dataSource._currentVirtual().rowIndex,
                App.tools._getLabelSerialRenderContext(),
              );
            } else if (type === "date") {
              act.isDynamicDate = true;
              if (!act.dateConfig) {
                act.dateConfig = {
                  showDate: true,
                  showTime: false,
                  dateFormat: "YYYY-MM-DD",
                  timeFormat: "HH:mm:ss",
                  offsetDays: 0,
                  offsetMinutes: 0,
                };
              }
              if (!act.isBarcode && !App.batch.state.activeInstanceId) act.set("editable", false);
              newValue = Utils.formatDate(new Date(), null, act.dateConfig);
            }

            if (newValue !== null) {
              act.rawContent = newValue;
              App.content.render(act);
            }

            if (act.isEditing && typeof act.exitEditing === "function") act.exitEditing();
            setTimeout(() => App.ui.updateInspector(), 0);
            App.history.saveState();
          },
          updateGeo: function (key, val, targetObj = null) {
            const act = targetObj || App.canvas.getActiveObject();
            if (!act) return;
            if (val === undefined || val === null) {
              const p = act.getPointByOrigin("left", "top");
              document.getElementById("propX").value = Utils.px2mm(p.x).toFixed(1);
              document.getElementById("propY").value = Utils.px2mm(p.y).toFixed(1);
              document.getElementById("propAngle").value = Math.round(act.angle);
              document.getElementById("propW").value = Utils.px2mm(act.getScaledWidth()).toFixed(1);
              document.getElementById("propH").value = Utils.px2mm(act.getScaledHeight()).toFixed(1);
            } else {
              const numVal = parseFloat(val);
              if (isNaN(numVal)) return;
              if (key === "angle") act.set("angle", numVal);
              else {
                const pxVal = Utils.mm2px(numVal);
                if (key === "left" || key === "top") {
                  let cx = parseFloat(document.getElementById("propX").value),
                    cy = parseFloat(document.getElementById("propY").value);
                  act.setPositionByOrigin(new fabric.Point(Utils.mm2px(key === "left" ? numVal : cx), Utils.mm2px(key === "top" ? numVal : cy)), "left", "top");
                } else if (key === "width") {
	                  if (act.type === "textbox") act.__batchManualWidth = true;
                  if (act.isParagraph) {
                    if (act.paragraphSizeMode !== "auto") act.fixedWidth = pxVal;
                    act.set("width", pxVal);
                    act.initDimensions();
                  } else {
                    act.type === "textbox" ? act.set("width", pxVal) : act.set("scaleX", pxVal / act.width);
                  }
                } else if (key === "height") {
	                  if (act.type === "textbox") act.__batchManualHeight = true;
                  if (act.isParagraph && act.paragraphSizeMode !== "auto") {
                    act.fixedHeight = pxVal;
                    act.set("height", pxVal);
                    act.initDimensions();
                  } else {
                    act.set("scaleY", pxVal / act.height);
                  }
                }
              }
              if (act.isTable && (key === "width" || key === "height")) {
                act.setCoords();
                App.tableEditor.normalizeScaledTable(act);
                return;
              }
              act.setCoords();
              App.canvas.requestRenderAll();
              App.history.saveState();
            }
          },

          stopTextEditing: function (act = App.canvas.getActiveObject()) {
            if (act?.isEditing && typeof act.exitEditing === "function") {
              act.exitEditing();
            }
            const hiddenTextarea = App.canvas?.hiddenTextarea;
            if (hiddenTextarea && document.activeElement === hiddenTextarea) {
              hiddenTextarea.blur();
            }
          },

          setProp: function (key, val) {
            const act = App.canvas.getActiveObject();
            if (act) {
              if (["i-text", "textbox", "text"].includes(act.type)) this.stopTextEditing(act);
              if (act.isTable) {
                const map = {};
                if (key === "fontFamily") map.fontFamily = val;
                if (key === "fontSize") map.fontSize = val;
                if (key === "fill") map.textColor = val;
                if (key === "textAlign") map.align = val;
                if (key === "stroke") map.borderColor = val;
                if (key === "strokeWidth") map.borderWidth = parseFloat(val);
                if (Object.keys(map).length > 0) {
                  App.tableEditor.updateActiveTableStyle(map);
                }
                return;
              }

              if (key === "keepWordsIntact") {
                const apply = (o) => {
                  o.set("keepWordsIntact", val);
                  o.set("splitByGrapheme", !val);
                  o.initDimensions();
                  o.setCoords();
                };
                if (act.type === "activeSelection") act.forEachObject(apply);
                else apply(act);
                App.canvas.requestRenderAll();
                App.history.saveState();
                return;
              }

              if (key === "textAlign" && ["i-text", "textbox", "text"].includes(act.type)) {
                if (act.isParagraph) {
                  // 段落框：仅改变框内水平对齐，不移动框体位置
                  act.set("textAlign", val);
                  act.set("dirty", true);
                  act.setCoords();
                  this.updateInspector();
                } else {
                  const validOrigin = val === "justify" ? "left" : val;
                  let anchorPoint;
                  if (validOrigin === "left") {
                    anchorPoint = act.getPointByOrigin("left", "top");
                  } else if (validOrigin === "right") {
                    anchorPoint = act.getPointByOrigin("right", "top");
                  } else {
                    anchorPoint = act.getPointByOrigin("center", "top");
                  }
                  act.set("textAlign", val);
                  act.set("originX", validOrigin);
                  act.setPositionByOrigin(anchorPoint, validOrigin, "top");
                  act.setCoords();
                  this.updateInspector();
                }
              } else {
                if (key === "strokeWidth" && val > 0 && (!act.stroke || act.stroke === "transparent")) {
                  act.set("stroke", "#666666");
                  const colorPicker = document.getElementById("shapeStroke") || document.getElementById("lineColor");
                  if (colorPicker) colorPicker.value = "#666666";
                }

                if (key === "fontSize") {
                  if (act.type === "activeSelection") {
                    act.forEachObject((o) => {
                      o.set(key, val);
                      if (o.isParagraph) o.baseFontSize = val;
                    });
                  } else {
                    act.set(key, val);
                    if (act.isParagraph) act.baseFontSize = val;
                  }
                } else {
                  act.type === "activeSelection" ? act.forEachObject((o) => o.set(key, val)) : act.set(key, val);
                }

                if (["fontSize", "fontFamily", "lineHeight", "charSpacing", "fontWeight", "fontStyle"].includes(key)) {
                  if (act.type === "activeSelection") {
                    act.forEachObject((o) => {
                      if (o.isParagraph) o.initDimensions();
                    });
                  } else if (act.isParagraph) {
                    act.initDimensions();
                  }
                }
              }

              if (key === "fontFamily") {
                App.fontManager.ensureBundledFont(val).then(() => {
                  if (act.isParagraph) act.initDimensions();
                  App.canvas.requestRenderAll();
                });
              }
              App.canvas.requestRenderAll();
              App.history.saveState();
              App.ui.updateGeo(null, null, act);
            }
          },

          setParagraphAlign: function (vAlign, hAlign) {
            const act = App.canvas.getActiveObject();
            if (!act || !act.isParagraph) return;
            act.set({ textVAlign: vAlign, textAlign: hAlign });
            act.set("dirty", true);
            act.setCoords();
            App.canvas.requestRenderAll();
            this.updateParagraphAlignUI();
            this.updateInspector();
            App.history.saveState();
          },

          setParagraphSizeMode: function (mode) {
            const act = App.canvas.getActiveObject();
            if (!act || !act.isParagraph) return;
            const nextMode = mode === "auto" ? "auto" : "fixed";
            if (nextMode === "fixed") {
              act.fixedWidth = Math.max(act.width, 50);
              act.fixedHeight = Math.max(act.height, 20);
            }
            act.set("paragraphSizeMode", nextMode);
            act.objectCaching = false;
            act.set("dirty", true);
            act.initDimensions();
            act.setCoords();
            App.canvas.requestRenderAll();
            this.updateInspector();
            App.history.saveState();
          },

          setParagraphOverflow: function (mode) {
            const act = App.canvas.getActiveObject();
            if (!act || !act.isParagraph) return;
            act.set("paragraphOverflow", ["overflow", "clip", "shrink"].includes(mode) ? mode : "overflow");
            act.objectCaching = false;
            act.set("dirty", true);
            act.initDimensions();
            act.setCoords();
            App.canvas.requestRenderAll();
            this.updateInspector();
            App.history.saveState();
          },

          setFitMode: function (mode) {
            if (mode === "auto") {
              this.setParagraphSizeMode("auto");
              return;
            }
            this.setParagraphSizeMode("fixed");
            this.setParagraphOverflow(mode === "fixed" ? "overflow" : mode);
          },

          updateParagraphAlignUI: function () {
            const act = App.canvas.getActiveObject();
            const wrap = document.getElementById("paragraphAlignWrap");
            const divider = document.getElementById("paragraphAlignDivider");
            const isPara = !!(act && act.isParagraph);
            if (wrap) wrap.classList.toggle("hidden", !isPara);
            if (divider) divider.classList.toggle("hidden", !isPara);
            document.querySelectorAll(".paragraph-align-btn").forEach((btn) => {
              const active = isPara && btn.dataset.v === act.textVAlign && btn.dataset.h === act.textAlign;
              btn.classList.toggle("bg-red-50", active);
              btn.classList.toggle("text-red-600", active);
              btn.classList.toggle("text-slate-500", !active);
              btn.setAttribute("aria-pressed", String(active));
            });
          },

          updateLineDash: function () {
            const act = App.canvas.getActiveObject();
            if (!act || act.type !== "line") return;
            const v = parseFloat(document.getElementById("lineDashVal").value) || 5;
            act.set("strokeDashArray", document.getElementById("lineDashCheck").checked ? [v, v] : null);
            App.canvas.requestRenderAll();
            App.history.saveState();
          },

          toggleStyle: function (style) {
            const act = App.canvas.getActiveObject();
            if (!act) return;
            if (act.isTable) {
              const cell = act.tableData.cells[0][0];
              let update = {};
              if (style === "bold") update.bold = !cell.bold;
              if (style === "italic") update.italic = !cell.italic;
              if (Object.keys(update).length > 0) {
                App.tableEditor.updateActiveTableStyle(update);
                document.getElementById("btnBold").classList.toggle("active", update.bold !== undefined ? update.bold : cell.bold);
                document.getElementById("btnItalic").classList.toggle("active", update.italic !== undefined ? update.italic : cell.italic);
              }
              return;
            }
            if (["i-text", "textbox", "text"].includes(act.type)) this.stopTextEditing(act);
            if (style === "bold") act.set("fontWeight", act.fontWeight === "bold" ? "normal" : "bold");
            else if (style === "italic") act.set("fontStyle", act.fontStyle === "italic" ? "normal" : "italic");
            else if (style === "underline") act.set("underline", !act.underline);
            if (act.isParagraph && style !== "underline") act.initDimensions();
            App.canvas.requestRenderAll();
            this.updateInspector();
            App.history.saveState();
          },
          toggleVertical: function () {
            const act = App.canvas.getActiveObject();
            if (!act || !["i-text", "text", "textbox"].includes(act.type)) return;
            const isVert = !!act.isVertical;
            const text = act.text || "";
            if (!isVert) {
              act._prevLineHeight = act.lineHeight;
              act._prevTextAlign = act.textAlign;
              const paragraphs = text.split("\n");
              const vertParagraphs = paragraphs.map((p) => {
                return p.split("").join("\n");
              });
              const vertText = vertParagraphs.join("\n\n");
              act.set({
                text: vertText,
                isVertical: true,
                textAlign: "center",
                lineHeight: 1,
                width: act.type === "textbox" ? act.width : undefined,
              });
            } else {
              const vertParagraphs = text.split(/\n\n/);
              const horizParagraphs = vertParagraphs.map((p) => {
                return p.replace(/\n/g, "");
              });
              const horizText = horizParagraphs.join("\n");
              act.set({
                text: horizText,
                isVertical: false,
                textAlign: act._prevTextAlign || "left",
                lineHeight: act._prevLineHeight || 1.2,
              });
            }

            if (act.isParagraph) act.initDimensions();
            act.setCoords();
            App.canvas.requestRenderAll();
            this.updateInspector();
            App.history.saveState();
          },

          updateShapeDash: function () {
            const act = App.canvas.getActiveObject();
            if (!act) return;
            const isChecked = document.getElementById("shapeDashCheck").checked;
            const v = parseInt(document.getElementById("shapeDashVal").value) || 5;
            act.set("strokeDashArray", isChecked ? [v, v] : null);
            App.canvas.requestRenderAll();
            App.history.saveState();
          },

          toggleShapeFill: function () {
            const act = App.canvas.getActiveObject();
            if (!act) return;
            const noFill = document.getElementById("shapeNoFill").checked;
            const wrapper = document.getElementById("shapeFillWrapper");
            if (act.isTable) {
              if (noFill) {
                App.tableEditor.updateActiveTableStyle({
                  bg: "transparent",
                });
                wrapper.classList.add("opacity-50", "pointer-events-none");
              } else {
                const color = document.getElementById("shapeFill").value || "#ffffff";
                App.tableEditor.updateActiveTableStyle({
                  bg: color,
                });
                wrapper.classList.remove("opacity-50", "pointer-events-none");
              }
              return;
            }

            if (noFill) {
              if (act.fill !== "transparent") act._lastColor = act.fill;
              act.set("fill", "transparent");
              wrapper.classList.add("opacity-50", "pointer-events-none");
              if (!act.strokeWidth || act.strokeWidth === 0) {
                const defaultStroke = "#666666";
                const defaultWidth = 0.5;
                act.set({
                  stroke: defaultStroke,
                  strokeWidth: defaultWidth,
                });
                const elColor = document.getElementById("shapeStroke");
                const elWidth = document.getElementById("shapeStrokeWidth");
                if (elColor) elColor.value = defaultStroke;
                if (elWidth) elWidth.value = defaultWidth;
              }
            } else {
              const color = act._lastColor || document.getElementById("shapeFill").value || "#666666";
              act.set("fill", color);
              wrapper.classList.remove("opacity-50", "pointer-events-none");
              document.getElementById("shapeFill").value = color;
            }
            App.canvas.requestRenderAll();
            App.history.saveState();
          },

          setShapeFill: function (val) {
            const act = App.canvas.getActiveObject();
            if (!act) return;
            if (act.isTable) {
              App.tableEditor.updateActiveTableStyle({
                bg: val,
              });
              document.getElementById("shapeNoFill").checked = false;
              document.getElementById("shapeFillWrapper").classList.remove("opacity-50", "pointer-events-none");
              return;
            }

            act.set("fill", val);
            act._lastColor = val;
            document.getElementById("shapeNoFill").checked = false;
            document.getElementById("shapeFillWrapper").classList.remove("opacity-50", "pointer-events-none");
            App.canvas.requestRenderAll();
            App.history.saveState();
          },

          updateToolbarState: function () {
            const act = App.canvas.getActiveObject();
            let count = 0;
            let type = "";
            if (act) {
              type = act.type;
              if (type === "activeSelection") {
                count = act.getObjects().length;
              } else {
                count = 1;
              }
            }

            const canTune = count >= 1;
            document.querySelectorAll(".tune-btn").forEach((btn) => (btn.disabled = !canTune));
            const canAlign = count >= 2;
            document.querySelectorAll(".align-btn").forEach((btn) => (btn.disabled = !canAlign));
            const canDistribute = count >= 3;
            document.querySelectorAll(".dist-btn").forEach((btn) => (btn.disabled = !canDistribute));
            const btnGroup = document.getElementById("btnGroup");
            const btnUngroup = document.getElementById("btnUngroup");
            if (btnGroup) {
              btnGroup.disabled = type !== "activeSelection";
            }

            if (btnUngroup) {
              const isGenericGroup = type === "group" && !act.isTable && !act.isBarcode;
              btnUngroup.disabled = !isGenericGroup;
            }
            const btnLock = document.getElementById("btnLock");
            if (btnLock) {
              btnLock.disabled = !act;
              if (act) {
                const isLocked = act.lockMovementX;
                btnLock.innerHTML = isLocked ? '<i class="ph ph-lock-key text-red-600"></i>' : '<i class="ph ph-lock-key-open"></i>';
                btnLock.classList.toggle("bg-red-50", !!isLocked);
              }
            }
            App.formatPainter.syncButtonState();
            this.updateParagraphAlignUI();
            if (this.isInteractionBusy()) {
              this._applyEditingBusyState(this._busyReasonLabel());
            }
          },

          _busyReasonLabel: function () {
            if (App.io && App.io.isProjectLoading && App.io.isProjectLoading()) return "项目正在加载，请稍候";
            return "输出任务进行中，请等待完成或先取消";
          },

          // 快捷数量仅作用于当前选中的序列号。数据源和标签模式各有自己的分页规则。
          updateQuickSerialCount: function () {
            const wrap = document.getElementById("serialCountQuick");
            if (!wrap) return;
            const act = App.canvas?.getActiveObject();
            const visible = !!(act?.isSerialNumber && act.serialConfig && !App.state.dataSource.isActive && App.state.paperType !== "label");
            wrap.classList.toggle("hidden", !visible);
            wrap.classList.toggle("flex", visible);
            if (!visible) return;
            const count = act.serialConfig.generateCount || 1;
            document.getElementById("serialCountQuickInput").value = count;
            document.getElementById("serialCountQuickMinus").disabled = count <= 1;
          },

          setQuickSerialCount: function (count) {
            const act = App.canvas.getActiveObject();
            if (!act?.isSerialNumber || !act.serialConfig || App.state.dataSource.isActive || App.state.paperType === "label") return;
            if (Number.isSafeInteger(count) && count >= 1) {
              this.updateSerialConfig("generateCount", count);
              document.getElementById("serialGenerateCount").value = count;
            }
            this.updateQuickSerialCount();
          },

          adjustSerialCount: function (delta) {
            const act = App.canvas.getActiveObject();
            if (act?.isSerialNumber && act.serialConfig) this.setQuickSerialCount(Math.max(1, (act.serialConfig.generateCount || 1) + delta));
          },

          updateInspector: function () {
            const ui = this._getUIProxy();
            const act = App.canvas.getActiveObject();
            this.updateQuickSerialCount();
            if (act) App.state.editingBackground = false;
            const hasBgImage = !!App.canvas.backgroundImage;
            if (!hasBgImage && App.state.editingBackground) App.state.editingBackground = false;
            const isBgEdit = App.state.editingBackground && hasBgImage;
            const hasSelection = !!act || isBgEdit;
            this.updateToolbarState();
            const allPanels = [
              "selectionControls",
              "dataTypeTabs",
              "affixProps",
              "geoProps",
              "transProps",
              "textProps",
              "imgProps",
              "lineProps",
              "shapeProps",
              "tableProps",
              "rectCornerControl",
              "dataProps",
              "barcodeProps",
              "dateProps",
              "pageNumProps",
              "serialProps",
              "sharedProps",
            ];
            allPanels.forEach((id) => ui(id).show(false));
            document.getElementById("dataTypeTabs")?.classList.replace("grid-cols-2", "grid-cols-4");
            ui("noSelection").show(!hasSelection);
            if (!hasSelection) {
              this.updateLayerList();
              return;
            }

            ui("selectionControls").show(true);
            const propLockBtn = document.getElementById("propLockBtn");
            const propLockIcon = document.getElementById("propLockIcon");
            const propLockText = document.getElementById("propLockText");
            if (propLockBtn && act) {
              const isLocked = act.lockMovementX;
              propLockIcon.className = isLocked ? "ph ph-lock-key text-red-600 text-lg" : "ph ph-lock-key-open text-lg";
              propLockText.innerText = isLocked ? "已锁定" : "未锁定";
              propLockText.className = isLocked ? "text-[10px] text-red-600 font-bold" : "text-[10px] text-slate-400";
            }

            if (isBgEdit) {
              this._renderBackgroundProps(ui, App.canvas.backgroundImage);
            } else if (act) {
              ui("geoProps").show(true);
              ui("transProps").show(true);
              this.updateGeo(null, null, act);
              ui("propOpacity").val(act.opacity || 1);
              ui("opacityVal").text(Math.round((act.opacity || 1) * 100) + "%");
              const supportsAffix = ["i-text", "textbox", "text"].includes(act.type) || act.isBarcode;
              ui("affixProps").show(supportsAffix);
              if (supportsAffix) {
                ui("propPrefix").val(act.prefixRaw !== undefined ? act.prefixRaw : act.prefix || "");
                ui("propSuffix").val(act.suffixRaw !== undefined ? act.suffixRaw : act.suffix || "");
              }

              const supportsDataBinding = ["i-text", "textbox", "text"].includes(act.type) || act.isBarcode;
              let currentType = "static";
              if (supportsDataBinding) {
                ui("dataTypeTabs").show(true);
                if (act.dataBinding && act.dataBinding.type === "variable") currentType = "variable";
                else if (act.isSerialNumber) currentType = "serial";
                else if (act.isDynamicDate) currentType = "date";
                ["static", "variable", "serial", "date"].forEach((type) => {
                  const btn = document.getElementById(`dtBtn-${type}`);
                  if (btn) {
                    const isActive = type === currentType;
                    btn.className = isActive
                      ? "py-1.5 text-center rounded-md transition text-[10px] font-bold bg-white text-red-600 shadow-sm ring-1 ring-black/5"
                      : "py-1.5 text-center rounded-md transition text-[10px] font-bold text-slate-500 hover:text-slate-700 hover:bg-gray-200/50";
                  }
                });
                if (currentType === "variable") {
                  ui("dataProps").show(true);
                  this._updateVDPUI(ui, act);
                } else if (currentType === "serial") {
                  ui("serialProps").show(true);
                  const labelRuleHint = document.getElementById("serialLabelRuleHint");
                  if (labelRuleHint) labelRuleHint.classList.toggle("hidden", App.state.paperType !== "label");
                  const cfg = act.serialConfig || {};
                  ui("serialStartValue").val(cfg.startValue);
                  ui("serialStep").val(cfg.step);
                  ui("serialRepeat").val(cfg.repeat);
                  ui("serialChangeType").val(cfg.changeType);
                  const wrapper = document.getElementById("serialGenerateCountWrapper");
                  if (wrapper) {
                    const isLabelMode = App.state.paperType === "label";
                    if (isLabelMode) {
                      wrapper.classList.add("hidden");
                    } else {
                      wrapper.classList.remove("hidden");
                      ui("serialGenerateCount").val(cfg.generateCount || 10);
                    }
                  }
                  ui("serialShowTotal").check(cfg.showTotal || false);
                  const sepWrapper = document.getElementById("serialTotalSeparatorWrapper");
                  if (sepWrapper) {
                    sepWrapper.classList.toggle("hidden", !cfg.showTotal);
                  }
                  const modeWrapper = document.getElementById("serialTotalModeWrapper");
                  if (modeWrapper) {
                    modeWrapper.classList.toggle("hidden", !cfg.showTotal);
                  }
                  ui("serialTotalMode").val(cfg.totalMode || "count");
                  ui("serialTotalSeparator").val(cfg.totalSeparator || "/");
                  this.updateSerialTotalPreviewDemo(cfg);
                  this.updateSerialPreview(cfg);
                } else if (currentType === "date") {
                  ui("dateProps").show(true);
                  const cfg = act.dateConfig || {};
                  const dSel = document.getElementById("dateFormat");
                  const tSel = document.getElementById("timeFormat");
                  if (dSel && dSel.options.length === 0) {
                    DATE_FMT_OPTS.forEach((o) => dSel.add(new Option(o.l, o.v)));
                    TIME_FMT_OPTS.forEach((o) => tSel.add(new Option(o.l, o.v)));
                  }
                  ui("dateShowDate").check(cfg.showDate);
                  ui("dateShowTime").check(cfg.showTime);
                  ui("dateFormat").val(cfg.dateFormat);
                  ui("timeFormat").val(cfg.timeFormat);
                  ui("dateOffsetDays").val(cfg.offsetDays || 0);
                  ui("dateOffsetMinutes").val(cfg.offsetMinutes || 0);
                  document.getElementById("dateFormatWrapper").classList.toggle("hidden", !cfg.showDate);
                  document.getElementById("timeFormatWrapper").classList.toggle("hidden", !cfg.showTime);
                }
              }

              if (act.isBarcode) {
                this._updateBarcodePanel(ui, act, currentType);
              } else if (["i-text", "textbox", "text"].includes(act.type)) {
                this._updateTextPanel(ui, act);
              } else if (act.type === "activeSelection") {
                this._handleMultiSelection(ui, act);
              } else if (act.isTable) {
                this._updateTablePanel(ui, act);
              } else if (act.type === "image") {
                this._updateImagePanel(ui, act, false);
              } else if (act.type === "line") {
                this._updateLinePanel(ui, act);
              } else if (["rect", "circle", "triangle", "polygon", "path"].includes(act.type)) {
                this._updateShapePanel(ui, act);
              }
            }

            this.updateLayerList();
          },
          setSharedId: function (val) {
            const act = App.canvas.getActiveObject();
            if (!act) return;
            const cleanVal = val.trim();
            act.set("sharedId", cleanVal);
            if (cleanVal) {
              App.variables.set(cleanVal, act.text || "", act);
            }
            App.history.saveState();
          },
          toggleSyncMode: function (mode) {
            const sharePanel = document.getElementById("syncPanel_share");
            const refPanel = document.getElementById("syncPanel_ref");
            const act = App.canvas.getActiveObject();
            if (mode === "none") {
              sharePanel.classList.add("hidden");
              refPanel.classList.add("hidden");
              if (act) {
                this.clearSyncData();
              }
            } else if (mode === "share") {
              sharePanel.classList.remove("hidden");
              refPanel.classList.add("hidden");
              if (act) document.getElementById("propSharedInput").value = act.sharedId || "";
            } else if (mode === "ref") {
              sharePanel.classList.add("hidden");
              refPanel.classList.remove("hidden");
              this.refreshSharedSelect();
              const select = document.getElementById("propSharedSelect");
              if (select) select.value = act.refId || "";
            }
          },

          refreshSharedSelect: function () {
            const select = document.getElementById("propSharedSelect");
            const act = App.canvas.getActiveObject();
            const currentId = act ? act.sharedId : "";
            select.innerHTML = '<option value="">选择共享字段</option>';
            const keys = App.content.getAvailableSharedIds();
            if (keys.length === 0) {
              const opt = document.createElement("option");
              opt.text = "(暂无共享字段)";
              opt.disabled = true;
              select.add(opt);
            }

            keys.forEach((key) => {
              const opt = document.createElement("option");
              opt.value = key;
              opt.text = key;
              if (key === currentId) opt.selected = true;
              select.add(opt);
            });
          },
          saveSharedId: function () {
            const input = document.getElementById("propSharedInput");
            const val = input.value.trim();
            if (!val) return Utils.toast("请输入共享名称", "error");
            const act = App.canvas.getActiveObject();
            if (!act) return;
            const exists = App.canvas.getObjects().some((obj) => {
              return obj !== act && obj.sharedId === val && obj.syncMode === "share";
            });
            if (exists) {
              return Utils.toast(`共享名称 "${val}" 已存在，请使用其他名称`, "error");
            }
            act.set({
              sharedId: val,
              syncMode: "share",
            });
            App.content.render(act);
            App.history.saveState();
            Utils.toast(`已设置共享字段: ${val}`);
            App.ui.updateInspector();
          },
          applyRefId: function (val) {
            if (!val) return;
            const act = App.canvas.getActiveObject();
            if (!act) return;
            act.set("refId", val);
            act.set("syncMode", "ref");
            act.set("editable", true);
            App.content.render(act);
            App.history.saveState();
            App.ui.updateInspector();
          },

          clearSyncData: function () {
            const act = App.canvas.getActiveObject();
            if (!act) return;
            act.set({
              sharedId: null,
              refId: null,
              syncMode: "none",
              editable: true,
            });
            const input = document.getElementById("propSharedInput");
            if (input) input.value = "";
            const select = document.getElementById("propSharedSelect");
            if (select) select.value = "";
            const noneRadio = document.querySelector('input[name="syncMode"][value="none"]');
            if (noneRadio) noneRadio.checked = true;
            document.getElementById("syncPanel_ref")?.classList.add("hidden");
            document.getElementById("syncPanel_share")?.classList.add("hidden");
            App.history.saveState();
            Utils.toast("已取消同步");
            App.ui.updateInspector();
          },

          _renderBackgroundProps: function (ui, bgObj) {
            ui("propOpacity").val(bgObj.opacity || 1);
            ui("opacityVal").text(Math.round((bgObj.opacity || 1) * 100) + "%");
            this._updateImagePanel(ui, bgObj, true);
          },

          _updateImagePanel: function (ui, obj, isBackground) {
            ui("imgProps").show(true);
            ui("affixProps").show(false);
            if (isBackground) {
              ui("imgNormalControls").show(false);
              ui("imgBgControls").show(true);
              document.getElementById("vdpImgDirCtrl").classList.add("hidden");
              const shouldPrint = obj.printBackground !== false;
              ui("checkPrintBg").check(shouldPrint);
            } else {
              ui("imgNormalControls").show(true);
              ui("imgBgControls").show(false);
              ui("dataTypeTabs").show(true);
              document.getElementById("dataTypeTabs")?.classList.replace("grid-cols-4", "grid-cols-2");
              const btnStatic = document.getElementById("dtBtn-static");
              const btnVariable = document.getElementById("dtBtn-variable");
              ["dtBtn-serial", "dtBtn-date"].forEach((id) => document.getElementById(id)?.classList.add("hidden"));
              const isVar = obj.dataBinding && obj.dataBinding.type === "variable";
              if (isVar) {
                ui("imgProps").show(false);
              }

              const activeClass = "py-1.5 text-center rounded-md transition text-[10px] font-bold bg-white text-red-600 shadow-sm ring-1 ring-black/5";
              const normalClass = "py-1.5 text-center rounded-md transition text-[10px] font-bold text-slate-500 hover:text-slate-700 hover:bg-gray-200/50";
              if (btnStatic) btnStatic.className = !isVar ? activeClass : normalClass;
              if (btnVariable) btnVariable.className = isVar ? activeClass : normalClass;
              if (isVar) {
                ui("dataProps").show(true);
                this._updateVDPUI(ui, obj);
                const dirCtrl = document.getElementById("vdpImgDirCtrl");
                const statusText = document.getElementById("vdpImgDirStatus");
                const btnText = document.getElementById("vdpImgDirBtnText");
                if (dirCtrl) {
                  dirCtrl.classList.remove("hidden");
                  if (obj.imgDirId && obj.imgDirName) {
                    statusText.innerText = `📁 ${obj.imgDirName}`;
                    statusText.className = "text-[10px] text-green-600 font-bold truncate max-w-[120px] inline-block align-bottom";
                    btnText.innerText = "更改文件夹...";
                    statusText.title = obj.imgDirName;
                  } else {
                    statusText.innerText = "未单独设置";
                    statusText.className = "text-[10px] text-orange-500 font-bold";
                    btnText.innerText = "设置图片文件夹...";
                  }
                }
              } else {
                ui("dataProps").show(false);
                document.getElementById("vdpImgDirCtrl").classList.add("hidden");
              }
            }
          },

          _handleMultiSelection: function (ui, act) {
            const objs = act.getObjects();
            const types = new Set(objs.map((o) => o.type));
            const isOnly = (...args) => [...types].every((t) => args.includes(t));
            if (isOnly("i-text", "textbox", "text")) {
              this._updateTextPanel(ui, objs[0]);
            } else if (isOnly("rect", "circle", "triangle", "polygon", "path")) {
              this._updateShapePanel(ui, objs[0]);
              ui("rectCornerControl").show(false);
            } else if (isOnly("line")) {
              this._updateLinePanel(ui, objs[0]);
            }
          },

          updateDateConfig: function (key, value) {
            const act = App.canvas.getActiveObject();
            if (!act || !act.isDynamicDate) return;
            const cfg = act.dateConfig;
            if (key === "showDate" && !value && !cfg.showTime) {
              document.getElementById("dateShowDate").checked = true;
              return Utils.toast("日期和时间至少显示一项", "info");
            }
            if (key === "showTime" && !value && !cfg.showDate) {
              document.getElementById("dateShowTime").checked = true;
              return Utils.toast("日期和时间至少显示一项", "info");
            }

            cfg[key] = value;
            if (key === "showDate") document.getElementById("dateFormatWrapper").classList.toggle("hidden", !value);
            if (key === "showTime") document.getElementById("timeFormatWrapper").classList.toggle("hidden", !value);
            const newText = Utils.formatDate(new Date(), null, cfg);
            act.rawContent = newText;
            App.content.render(act);
            App.history.saveState();
          },

          updatePageConfig: function (key, value) {
            const act = App.canvas.getActiveObject();
            if (!act || !act.isDynamicPageNum || !act.pageConfig) return;
            if (key === "startFrom" && (!Number.isSafeInteger(value) || value < 0)) {
              document.getElementById("pageStartFrom").value = act.pageConfig.startFrom;
              return;
            }
            if (!(App.state.paperType === "label" && App.state.label.mode === "preview")) App.batch.ensureActivePageBaseline?.();
            act.pageConfig[key] = value;
            const virt = App.dataSource._currentVirtual();
            const text = App.dataSource._formatPageNum(act.pageConfig, {
              page: App.state.currentDataIndex || 0,
              total: App.dataSource.calculateTotalPages(),
              copy: virt.copyIndex,
              copies: virt.copies,
            });
            act.rawContent = text;
            App.content.render(act);
            App.canvas.requestRenderAll();
            App.history.saveState();
          },
          updateSerialConfig: function (key, value) {
            const act = App.canvas.getActiveObject();
            if (!act || (!act.isSerialNumber && !act.isBarcode)) return;
            if (!act.serialConfig) return;
            // 数量输入清空或尚未形成有效整数时保留上一次规则。
            if (key === "generateCount" && (!Number.isSafeInteger(value) || value < 1)) return;
            if (key === "generateCount" && act.serialConfig[key] === value) return;
            if ((key === "step" || key === "repeat") && (!Number.isFinite(value) || value < 1)) {
              value = 1;
              const input = document.getElementById(key === "step" ? "serialStep" : "serialRepeat");
              if (input) input.value = value;
            }
            const isLabelPreview = App.state.paperType === "label" && App.state.label.mode === "preview";
            // 单页设计首次通过序列数量扩展为多页时，先记录修改前的模板与当前页基线
            if (!isLabelPreview) App.batch.ensureActivePageBaseline?.();
            act.serialConfig[key] = value;

            if (key === "showTotal") {
              const sepWrapper = document.getElementById("serialTotalSeparatorWrapper");
              if (sepWrapper) {
                sepWrapper.classList.toggle("hidden", !value);
              }
              const modeWrapper = document.getElementById("serialTotalModeWrapper");
              if (modeWrapper) {
                modeWrapper.classList.toggle("hidden", !value);
              }
              this.updateSerialTotalPreviewDemo(act.serialConfig);
            }
            if (key === "totalSeparator" || key === "totalMode") {
              this.updateSerialTotalPreviewDemo(act.serialConfig);
            }

            this.updateSerialPreview(act.serialConfig);
            const serialContext = App.tools._getLabelSerialRenderContext();
            if (isLabelPreview) {
              // 预览态修改的是整条序列规则：写回模板并刷新全部可见标签，不能把当前标签文字固化成覆盖。
              const templateId = act.templateObjectId || act.id;
              const applied = App.batch.updateLabelSerialRule(templateId, act.serialConfig);
              if (applied) App.tools._refreshLabelSerialObjects(applied.templateId, applied.config, serialContext);
              App.state.hasUnsavedChanges = true;
              App.draft.schedule();
              return;
            }
            const currentIndex = App.dataSource._currentVirtual().rowIndex;
            if (key === "generateCount") {
              if (act.serialConfig.showTotal) {
                let newText = App.tools._formatSerialNumber(act.serialConfig, currentIndex, serialContext);
                act.rawContent = newText;
                App.content.render(act);
              }
            } else {
              let newText = App.tools._formatSerialNumber(act.serialConfig, currentIndex, serialContext);
              act.rawContent = newText;
              App.content.render(act);
            }

            // 先采集覆盖并记录历史，再刷新分页/总览，确保当前页立即显示已修改并使用新的总页数
            App.history.saveState();
            if (key === "generateCount") App.dataSource.updateNavUI();
          },

          updateSerialPreview: function (config) {
            const context = App.tools._getLabelSerialRenderContext();
            const preview = [];
            if (context) {
              const indices = context.items.length ? context.items.slice(0, 6).map((item) => item.rowIndex) : [0];
              indices.forEach((index) => {
                preview.push(App.tools._formatSerialNumber(config, index, context));
              });
              const suffix = context.totalCount > indices.length ? ", ..." : "";
              const previewText = preview.join(", ") + suffix;
              const el = document.getElementById("serialPreviewText");
              if (el) el.innerText = "预览: " + previewText;
              return;
            }
            const previewCount = 6;
            for (let i = 0; i < previewCount; i++) {
              let text = App.tools._formatSerialNumber(config, i);
              preview.push(text);
            }

            const previewText = preview.join(", ") + "...";
            const el = document.getElementById("serialPreviewText");
            if (el) el.innerText = "预览: " + previewText;
          },

          updateSerialTotalPreviewDemo: function (config) {
            const el = document.getElementById("serialTotalPreviewDemo");
            if (el) {
              const context = App.tools._getLabelSerialRenderContext();
              const sampleIndex = context?.items?.length ? context.items[0].rowIndex : 0;
              let sample = App.tools._formatSerialNumber(config, sampleIndex, context);
              el.innerText = sample;
            }
            const hint = document.getElementById("serialTotalModeHint");
            if (hint) {
              const isCount = (config?.totalMode || "count") !== "endValue";
              hint.textContent = isCount
                ? "生成页数：104/4 表示共生成 4 页"
                : "序列末尾值：104/107 表示序号到 107";
              hint.classList.toggle("hidden", !config?.showTotal);
            }
          },
          _getUIProxy: function () {
            return (id) => {
              const el = document.getElementById(id);
              return {
                el,
                val: (v) => {
                  if (el) {
                    el.value = v ?? "";
                    if (typeof FontPicker !== 'undefined') FontPicker.setValue(el, v ?? "");
                  }
                  return this._getUIProxy()(id);
                },
                text: (v) => {
                  if (el) el.innerText = v;
                  return this._getUIProxy()(id);
                },
                check: (v) => {
                  if (el) el.checked = !!v;
                  return this._getUIProxy()(id);
                },
                show: (force = true) => {
                  if (el) el.classList.toggle("hidden", !force);
                  return this._getUIProxy()(id);
                },
                parentShow: (force = true) => {
                  if (el && el.parentElement) el.parentElement.classList.toggle("hidden", !force);
                  return this._getUIProxy()(id);
                },
                active: (force) => {
                  if (el) el.classList.toggle("active", !!force);
                  return this._getUIProxy()(id);
                },
              };
            };
          },

          _updateBarcodePanel: function (ui, act, currentType) {
            ui("barcodeProps").show(true);
            const cfg = act.barcodeConfig || {};
            const isAutoGenerated = act.isSerialNumber || act.isDynamicDate || currentType === "variable";
            const inputContainer = document.getElementById("bcText").parentElement;
            if (isAutoGenerated) {
              if (inputContainer) inputContainer.classList.add("hidden");
              const sharedCheck = document.getElementById("bcUseShared");
              if (sharedCheck && sharedCheck.parentElement && sharedCheck.parentElement.parentElement) {
                sharedCheck.parentElement.parentElement.classList.add("hidden");
              }
            } else {
              if (inputContainer) inputContainer.classList.remove("hidden");
              const sharedCheck = document.getElementById("bcUseShared");
              if (sharedCheck && sharedCheck.parentElement && sharedCheck.parentElement.parentElement) {
                sharedCheck.parentElement.parentElement.classList.remove("hidden");
              }

              const isSharedRef = act.syncMode === "ref";
              const checkbox = document.getElementById("bcUseShared");
              const textArea = document.getElementById("bcText");
              const select = document.getElementById("bcSharedSelect");
              checkbox.checked = isSharedRef;
              if (!isSharedRef) {
                ui("bcText").val(act.rawContent !== undefined ? act.rawContent : cfg.text);
              }
            }

            ui("bcType").val(cfg.type);
            ui("bcColor").val(cfg.color);
            ui("bcShowText").check(cfg.showText !== false);
            ui("bcTextAlign").val(cfg.textAlign || "center");
            ui("bcBarHeight").val(cfg.barheight || 10);
            ui("bcFontSize").val(cfg.fontSize || 10);
            ui("bcTextGap").val(cfg.textGap || 0);
            ui("bcEcc").val(cfg.ecc || "Q");
            App.barcode.toggleOptions(cfg.type);
          },

          _updateTablePanel: function (ui, act) {
            ui("tableProps").show(true);
            ui("textProps").show(true);
            ui("shapeProps").show(true);
            ui("affixProps").show(false);
            ui("propLineHeight").parentShow(false);
            ui("propCharSpacing").parentShow(false);
            ui("shapeDash").show(false);
            ui("rectCornerControl").show(false);
            document.getElementById("fitModeWrap")?.classList.add("hidden");
            document.getElementById("paragraphAlignPanel")?.classList.add("hidden");
            const propH = document.getElementById("propH");
            if (propH) propH.disabled = false;
            const cell = act.tableData.cells[0]?.[0] || App.tableEditor.createCell();
            ui("propFont").val(cell.fontFamily);
            ui("propSize").val(Utils.px2pt(cell.fontSize));
            ui("propColor").val(cell.textColor);
            ui("btnBold").active(cell.bold);
            ui("btnItalic").active(cell.italic);
            ui("btnUnderline").active(false);
            ui("btnVertical").active(!!act.isVertical);
            const isTransparent = cell.bg === "transparent" || !cell.bg;
            ui("shapeFill").val(isTransparent ? "#f2f2f2" : cell.bg);
            if (ui("shapeFillWrapper").el) ui("shapeFillWrapper").el.classList.remove("opacity-50", "pointer-events-none");
            ui("shapeNoFill").check(cell.bg === "transparent");
            ui("shapeStroke").val(cell.borderColor);
            ui("shapeStrokeWidth").val(cell.borderWidth);
            ui("varSettings").show(false);
          },

          _updateTextPanel: function (ui, act) {
            ui("textProps").show(true);
            ui("sharedProps").show(true);
            const isParagraph = !!act.isParagraph;
            const align = act.textAlign || "left";
            const alignLabels = {
              left: "靠左",
              center: "居中",
              right: "靠右",
              justify: "两端对齐",
            };
            ui("textAlignLabel").text(isParagraph ? "逐行对齐" : "文字对齐");
            ui("textAlignValue").text(alignLabels[align] || alignLabels.left);
            const paragraphAlignPanel = document.getElementById("paragraphAlignPanel");
            if (paragraphAlignPanel) paragraphAlignPanel.classList.toggle("hidden", !isParagraph);
            if (isParagraph) {
              const verticalLabel = { top: "上", middle: "中", bottom: "下" };
              const horizontalLabel = { left: "左", center: "中", right: "右" };
              const currentVertical = act.textVAlign || "top";
              const currentHorizontal = ["left", "center", "right"].includes(align) ? align : "left";
              const label =
                currentVertical === "middle" && currentHorizontal === "center"
                  ? "正中央"
                  : `${horizontalLabel[currentHorizontal]}${verticalLabel[currentVertical]}`;
              ui("paragraphAlignValue").text(label);
            }
            document.querySelectorAll(".text-align-btn").forEach((btn) => {
              const isActive = btn.dataset.textAlign === align;
              btn.classList.toggle("bg-red-50", isActive);
              btn.classList.toggle("text-red-600", isActive);
              btn.setAttribute("aria-pressed", String(isActive));
            });

            const fitWrap = document.getElementById("fitModeWrap");
            const fitHint = document.getElementById("fitModeHint");
            if (fitWrap) fitWrap.classList.toggle("hidden", !isParagraph);
            const legacyMode = act.fitMode || "fixed";
            const sizeMode = isParagraph
              ? act.paragraphSizeMode || (legacyMode === "auto" ? "auto" : "fixed")
              : "auto";
            const overflowMode = isParagraph
              ? act.paragraphOverflow ||
                (legacyMode === "clip" ? "clip" : legacyMode === "shrink" ? "shrink" : "overflow")
              : "overflow";
            if (isParagraph) {
              document.querySelectorAll(".size-mode-btn").forEach((btn) => {
                const isActive = btn.dataset.sizeMode === sizeMode;
                btn.classList.toggle("bg-red-50", isActive);
                btn.classList.toggle("text-red-600", isActive);
                btn.classList.toggle("border-red-300", isActive);
              });
              document.querySelectorAll(".overflow-mode-btn").forEach((btn) => {
                const isActive = btn.dataset.overflow === overflowMode;
                btn.classList.toggle("bg-red-50", isActive);
                btn.classList.toggle("text-red-600", isActive);
                btn.classList.toggle("border-red-300", isActive);
              });
              document.getElementById("paragraphOverflowWrap")?.classList.toggle("hidden", sizeMode === "auto");
              if (fitHint) {
                fitHint.textContent =
                  sizeMode === "auto"
                    ? "宽度保持不变，框高随文本内容自动变化"
                    : overflowMode === "overflow"
                    ? "框尺寸固定，文字可显示到框外"
                    : overflowMode === "clip"
                    ? "框尺寸固定，文字超出部分被裁剪"
                    : `框尺寸固定，仅在必要时自动缩小字号（当前 ${Utils.px2pt(act.fontSize).toFixed(1)} pt / 设置 ${Utils.px2pt(act.baseFontSize || act.fontSize).toFixed(1)} pt）`;
              }
            }
            const propH = document.getElementById("propH");
            if (propH) propH.disabled = isParagraph && sizeMode === "auto";
            ui("propLineHeight")
              .parentShow(true)
              .val(act.lineHeight || 1.2);
            ui("lineHeightVal").val(act.lineHeight || 1.2);
            ui("propCharSpacing")
              .parentShow(true)
              .val(act.charSpacing || 0);
            ui("charSpacingVal").val(act.charSpacing || 0);
            const kwc = document.getElementById("keepWordsIntactCheck");
            if (kwc) kwc.checked = !!act.keepWordsIntact;
            ui("propFont").val(act.fontFamily);
            ui("propSize").val(Utils.px2pt(isParagraph ? act.baseFontSize || act.fontSize : act.fontSize));
            ui("propColor").val(act.fill);
            ui("btnBold").active(act.fontWeight === "bold");
            ui("btnItalic").active(act.fontStyle === "italic");
            ui("btnUnderline").active(!!act.underline);
            ui("btnVertical").active(!!act.isVertical);
            const sharedId = act.sharedId;
            const radios = document.getElementsByName("syncMode");
            const sharePanel = document.getElementById("syncPanel_share");
            const refPanel = document.getElementById("syncPanel_ref");
            const input = document.getElementById("propSharedInput");
            const btn = document.getElementById("propSharedBtn");
            const hint = document.getElementById("propSharedHint");
            sharePanel.classList.add("hidden");
            refPanel.classList.add("hidden");
            const currentMode = act.syncMode || (sharedId ? "share" : "none");
            radios.forEach((r) => (r.checked = r.value === currentMode));
            if (currentMode === "share") {
              sharePanel.classList.remove("hidden");
              if (input) {
                input.value = sharedId || "";
                input.disabled = true;
              }
              if (btn) {
                btn.innerText = "删除";
                btn.onclick = () => App.ui.clearSyncData();
              }
              if (hint) {
                const code = document.createElement("b");
                code.className = "text-red-600";
                code.textContent = `{${sharedId}}`;
                hint.replaceChildren("提示：在其他字段前后缀中输入", code, "可引用。");
              }
            } else if (currentMode === "ref") {
              refPanel.classList.remove("hidden");
              this.refreshSharedSelect();
              const select = document.getElementById("propSharedSelect");
              if (select) select.value = act.refId || "";
            } else {
              if (input) {
                input.value = "";
                input.disabled = false;
              }
              if (btn) {
                btn.innerText = "保存";
                btn.onclick = () => App.ui.saveSharedId();
              }
              if (hint) {
                hint.textContent = "提示：在其他字段前后缀中输入 {共享字段名} 可引用。";
              }
            }

            if (typeof act.prefixRaw === "undefined") act.prefixRaw = act.prefix || "";
            if (typeof act.suffixRaw === "undefined") act.suffixRaw = act.suffix || "";
            const pRaw = act.prefixRaw !== undefined ? act.prefixRaw : act.prefix || "";
            const sRaw = act.suffixRaw !== undefined ? act.suffixRaw : act.suffix || "";
            ui("propPrefix").val(pRaw);
            ui("propSuffix").val(sRaw);
            if (act.isDynamicPageNum) {
              ui("pageNumProps").show(true);
              ui("pageFormat").val(act.pageConfig.format);
              ui("pageStartFrom").val(act.pageConfig.startFrom);
              ui("dataTypeTabs").show(false);
            } else {
              ui("pageNumProps").show(false);
            }
            this.updateParagraphAlignUI();
          },

          _updateLinePanel: function (ui, act) {
            ui("lineProps").show(true);
            ui("lineColor").val(act.stroke);
            ui("lineStrokeWidth").val(act.strokeWidth);
            const dash = act.strokeDashArray;
            ui("lineDashCheck").check(!!(dash && dash.length));
            ui("lineDashVal").val((dash && dash[0]) || 5);
          },

          _updateShapePanel: function (ui, act) {
            ui("shapeProps").show(true);
            ui("affixProps").show(false);
            const isTransparent = act.fill === "transparent" || !act.fill;
            ui("shapeNoFill").check(isTransparent);
            const wrapper = ui("shapeFillWrapper").el;
            if (wrapper) {
              if (isTransparent) {
                wrapper.classList.add("opacity-50", "pointer-events-none");
                ui("shapeFill").val(act._lastColor || "#666666");
              } else {
                wrapper.classList.remove("opacity-50", "pointer-events-none");
                ui("shapeFill").val(act.fill);
              }
            }
            ui("shapeStroke").val(act.stroke || "#666666");
            ui("shapeStrokeWidth").val(act.strokeWidth || 0);
            const dash = act.strokeDashArray;
            ui("shapeDash")
              .check(!!(dash && dash.length))
              .parentShow(true);
            ui("shapeDashVal").val((dash && dash[0]) || 5);
            if (act.type === "rect" || act.isSmartRect) {
              ui("rectCornerControl").show(true);
              const conf = act.cornerConfig || {
                tl: act.rx || 0,
                tr: act.rx || 0,
                bl: act.rx || 0,
                br: act.rx || 0,
                style: "round",
              };
              ui("cornerStyle").val(conf.style);
              ["tl", "tr", "bl", "br"].forEach((k) => ui(`corner${k.toUpperCase()}`).val(conf[k]));
              if (conf.tl === conf.tr && conf.tr === conf.bl && conf.bl === conf.br) {
                ui("masterRadius").val(conf.tl);
                ui("masterRadiusVal").val(conf.tl);
              }
            }
          },

          _updateVDPUI: function (ui, act) {
            const ds = App.state.dataSource;
            if (!ds.isActive || !ds.workbook) {
              ui("noDataSourceTip").show(true);
              ui("bindControls").show(false);
              return;
            }

            ui("noDataSourceTip").show(false);
            ui("bindControls").show(true);
            const sheetSel = ui("bindSheet").el;
            if (sheetSel) {
              const targetSheet = (act.dataBinding && act.dataBinding.sheet) || ds.currentSheet;
              sheetSel.innerHTML = "";
              ds.sheetNames.forEach((s) => sheetSel.add(new Option(s, s)));
              sheetSel.value = targetSheet;
              let headers = [];
              if (targetSheet === ds.currentSheet) {
                headers = ds.headers;
              } else {
                try {
                  const ws = ds.workbook.Sheets[targetSheet];
                  if (ws) {
                    const json = XLSX.utils.sheet_to_json(ws, {
                      header: 1,
                    });
                    if (json.length > 0) headers = json[0].map((h) => String(h || "").trim());
                  }
                } catch (e) {}
              }

              const fieldSel = ui("bindField").el;
              if (fieldSel) {
                fieldSel.innerHTML = "";
                if (headers.length === 0) fieldSel.add(new Option("无字段", ""));
                else headers.forEach((f) => fieldSel.add(new Option(f, f)));
                fieldSel.value = (act.dataBinding && act.dataBinding.field) || "";
              }
            }
          },
          updateLayerList: function () {
            const list = document.getElementById("layerList");
            if (!list) return;
            list.innerHTML = "";
            const isLabelPreview = App.state.paperType === "label" && App.state.label.mode === "preview";
            let objs = [];
            let bgObj = null;
            if (isLabelPreview) {
              const designData = App.state.label.designContent;
              if (designData) {
                objs = (designData.objects || []).filter((o) => !o.isGrid).reverse();
                bgObj = designData.backgroundImage;
              }
            } else {
              objs = App.canvas
                .getObjects()
                .filter((o) => !o.isGrid)
                .reverse();
              bgObj = App.canvas.backgroundImage;
            }

            const activeRaw = App.canvas.getActiveObject();
            let activeObjs = [];
            if (!isLabelPreview && activeRaw) {
              activeObjs = activeRaw.type === "activeSelection" && activeRaw._objects ? activeRaw._objects : [activeRaw];
            }

            const renderItem = (config) => {
              const { icon, name, obj, isBg } = config;
              const isSelected = !isLabelPreview && (isBg ? App.state.editingBackground : activeObjs.includes(obj));
              const div = document.createElement("div");
              const cursorClass = isLabelPreview ? "cursor-default" : "cursor-pointer";
              const opacityClass = isLabelPreview ? "opacity-90" : "";
              const baseClass = `layer-item flex items-center justify-between px-3 py-2.5 border-b border-gray-100 last:border-b-0 text-xs transition-all select-none group border-l-4 ${cursorClass} ${opacityClass}`;
              const activeClass = "bg-red-50 border-l-red-500 text-red-600 font-bold";
              const normalClass = "bg-white border-l-transparent text-slate-600 hover:bg-gray-50";
              div.className = `${baseClass} ${isSelected ? activeClass : normalClass}`;
              if (!isBg && !isLabelPreview) div.setAttribute("draggable", "true");
              const deleteBtnHtml = `
                <button class="layer-order-btn w-6 h-6 flex items-center justify-center rounded text-gray-400 hover:text-blue-600 hover:bg-blue-100 opacity-0 group-hover:opacity-100 transition-all shrink-0" title="置顶">
                    <i class="ph ph-arrow-fat-line-up"></i>
                </button>
                <button class="layer-order-btn w-6 h-6 flex items-center justify-center rounded text-gray-400 hover:text-orange-600 hover:bg-orange-100 opacity-0 group-hover:opacity-100 transition-all shrink-0" title="置底">
                    <i class="ph ph-arrow-fat-line-down"></i>
                </button>
                <button class="del-btn w-6 h-6 flex items-center justify-center rounded text-gray-400 hover:text-red-600 hover:bg-red-100 opacity-0 group-hover:opacity-100 transition-all shrink-0" title="删除">
                    <i class="ph ph-trash"></i>
                </button>`;
              div.innerHTML = `
                  <div class="flex items-center gap-2.5 overflow-hidden pointer-events-none flex-1">
                      <i class="ph ${icon} text-lg shrink-0 opacity-80"></i>
                      <span class="truncate layer-item-label"></span>
                  </div>
                  ${deleteBtnHtml}
              `;
              div.querySelector(".layer-item-label").textContent = String(name);
              if (!isLabelPreview) {
                div.fabricObj = obj;
                div.onclick = (e) => {
                  if (isBg) {
                    App.canvas.discardActiveObject();
                    App.canvas.requestRenderAll();
                    App.state.editingBackground = true;
                  } else {
                    App.state.editingBackground = false;
                    if (e.ctrlKey || e.metaKey) {
                      const idx = activeObjs.indexOf(obj);
                      let newSel = idx > -1 ? activeObjs.filter((o) => o !== obj) : [...activeObjs, obj];
                      if (newSel.length > 1) {
                        const sel = new fabric.ActiveSelection(newSel, { canvas: App.canvas });
                        App.canvas.setActiveObject(sel);
                      } else if (newSel.length === 1) {
                        App.canvas.setActiveObject(newSel[0]);
                      } else {
                        App.canvas.discardActiveObject();
                      }
                    } else {
                      App.canvas.setActiveObject(obj);
                    }
                  }
                  App.canvas.requestRenderAll();
                  this.updateInspector();
                };
                div.ondblclick = (e) => {
                  e.preventDefault();
                  if (!isSelected) div.click();
                  App.ui.switchTab("props");
                };
                if (!isBg) {
                  div.addEventListener("dragstart", (e) => {
                    div.classList.add("dragging");
                    e.dataTransfer.effectAllowed = "move";
                    if (!isSelected) {
                      App.canvas.setActiveObject(obj);
                      App.canvas.requestRenderAll();
                    }
                  });
                  div.addEventListener("dragend", () => {
                    div.classList.remove("dragging");
                    this._finalizeLayerOrder();
                  });
                }
              }

              const delBtn = div.querySelector(".del-btn");
              if (delBtn) {
                delBtn.onclick = (e) => {
                  e.stopPropagation();
                  if (isLabelPreview) {
                    const content = App.state.label.designContent;
                    if (isBg) {
                      delete content.backgroundImage;
                    } else {
                      if (content && content.objects) {
                        const idx = content.objects.indexOf(obj);
                        if (idx > -1) {
                          content.objects.splice(idx, 1);
                        }
                      }
                    }

                    App.label.renderPreview();
                    this.updateLayerList();
                    Utils.toast("已在预览中删除图层");
                  } else {
                    if (isBg) {
                      App.paper.clearBackground();
                    } else {
                      App.canvas.remove(obj);
                      App.canvas.discardActiveObject();
                      App.history.saveState();
                      App.state.editingBackground = false;
                      this.updateInspector();
                    }
                  }
                };
              }

              const orderBtns = div.querySelectorAll(".layer-order-btn");
              if (orderBtns.length === 2 && !isLabelPreview && !isBg) {
                orderBtns[0].onclick = (e) => {
                  e.stopPropagation();
                  App.tools.bringToFront();
                };
                orderBtns[1].onclick = (e) => {
                  e.stopPropagation();
                  App.tools.sendToBack();
                };
              }

              return div;
            };
            objs.forEach((o) => {
              let icon = "ph-square";
              let label = o.type;
              const checkType = (typeStr) => o.type === typeStr;
              if (o.isBarcode) {
                icon = "ph-barcode";
                label = "条码";
              } else if (o.isTable) {
                icon = "ph-table";
                label = "表格";
              } else if ((o.type || "").includes("text")) {
                icon = "ph-text-t";
                label = o.text ? o.text.substring(0, 12) : "文本";
              } else if (checkType("image")) {
                icon = "ph-image";
                label = "图片";
              } else if (checkType("line")) {
                icon = "ph-line-segment";
                label = "线条";
              } else if (["rect", "circle", "triangle"].includes(o.type)) {
                icon = "ph-shapes";
                label = "形状";
              } else if (checkType("group")) {
                icon = "ph-squares-four";
                label = "组合";
              }

              list.appendChild(
                renderItem({
                  icon,
                  name: label,
                  obj: o,
                  isBg: false,
                }),
              );
            });
            if (bgObj) {
              list.appendChild(
                renderItem({
                  icon: "ph-image-square",
                  name: "【背景】图片",
                  obj: bgObj,
                  isBg: true,
                }),
              );
            }

            if (!isLabelPreview) {
              list.ondragover = (e) => {
                e.preventDefault();
                const afterElement = this._getDragAfterElement(list, e.clientY);
                const draggable = document.querySelector(".dragging");
                if (!draggable) return;
                if (afterElement == null) {
                  const last = list.lastElementChild;
                  if (last && !last.getAttribute("draggable")) {
                    list.insertBefore(draggable, last);
                  } else {
                    list.appendChild(draggable);
                  }
                } else {
                  list.insertBefore(draggable, afterElement);
                }
              };
            }
          },
          switchTab: function (tabName) {
            const tabs = ["props", "layers", "data"];
            tabs.forEach((t) => {
              const btn = document.getElementById(`tabBtn-${t}`);
              const content = document.getElementById(`tabContent-${t}`);
              if (t === tabName) {
                btn.classList.add("bg-white", "text-slate-700", "border-red-600");
                btn.classList.remove("text-slate-500", "border-transparent", "hover:bg-gray-100");
                content.classList.remove("hidden");
              } else {
                btn.classList.remove("bg-white", "text-slate-700", "border-red-600");
                btn.classList.add("text-slate-500", "border-transparent", "hover:bg-gray-100");
                content.classList.add("hidden");
              }
            });
            if (tabName === "layers") {
              this.updateLayerList();
            }
          },

          updateBind: async function (key, val) {
            const act = App.canvas.getActiveObject();
            if (!act || !act.dataBinding) return;
            act.dataBinding[key] = val;
            const ds = App.state.dataSource;
            if (key === "sheet" && ds.workbook) {
              try {
                const worksheet = ds.workbook.Sheets[val];
                const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
                const headers = json.length ? json[0].map((h) => String(h || "").trim()) : [];
                if (!headers.includes(act.dataBinding.field)) {
                  act.dataBinding.field = headers.length ? headers[0] : "";
                }
              } catch (e) {
                console.warn("Sheet switch error:", e);
              }
            }

            if (ds.isActive && ds.workbook) {
              const targetSheet = act.dataBinding.sheet;
              const targetField = act.dataBinding.field;
              if (!App.dataSource._sheetCache) App.dataSource._sheetCache = {};
              if (!App.dataSource._sheetCache[targetSheet]) {
                const ws = ds.workbook.Sheets[targetSheet];
                if (ws) {
                  App.dataSource._sheetCache[targetSheet] = XLSX.utils.sheet_to_json(ws, {
                    raw: false,
                    dateNF: "yyyy-mm-dd",
                    defval: "",
                  });
                }
              }

              const dataList = App.dataSource._sheetCache[targetSheet];
              const pageIndex = App.dataSource._currentVirtual().rowIndex;
              let newRawValue = "";
              if (dataList && dataList.length > 0) {
                const safeIndex = Math.min(pageIndex, dataList.length - 1);
                const row = dataList[safeIndex];
                if (row) {
                  const rowVal = row[targetField];
                  newRawValue = rowVal !== undefined && rowVal !== null ? String(rowVal) : "";
                }
              } else {
                newRawValue = `{${targetField}}`;
              }

              if (act.type === "image") {
                await App.dataSource._updateImageAsync(act, newRawValue);
                App.canvas.requestRenderAll();
              } else {
                act.rawContent = newRawValue;
                App.content.render(act);
              }
            }
            this.updateInspector();
            App.history.saveState();
          },

          refreshSharedSelectForBarcode: function () {
            const select = document.getElementById("bcSharedSelect");
            const act = App.canvas.getActiveObject();
            const currentRefId = act ? act.refId : "";
            select.innerHTML = '<option value="">选择共享字段</option>';
            const keys = App.content.getAvailableSharedIds();
            if (keys.length === 0) {
              const opt = document.createElement("option");
              opt.text = "(暂无可用字段)";
              opt.disabled = true;
              select.add(opt);
            }

            keys.forEach((key) => {
              const opt = document.createElement("option");
              opt.value = key;
              opt.text = key;
              if (key === currentRefId) opt.selected = true;
              select.add(opt);
            });
          },
          _getDragAfterElement: function (container, y) {
            const draggableElements = [...container.querySelectorAll('.layer-item[draggable="true"]:not(.dragging)')];
            return draggableElements.reduce(
              (closest, child) => {
                const box = child.getBoundingClientRect();
                const offset = y - box.top - box.height / 2;
                if (offset < 0 && offset > closest.offset) {
                  return {
                    offset: offset,
                    element: child,
                  };
                } else {
                  return closest;
                }
              },
              {
                offset: Number.NEGATIVE_INFINITY,
              },
            ).element;
          },
          _replaceObject: function (oldObj, newObj) {
            const canvas = App.canvas;
            const idx = canvas.getObjects().indexOf(oldObj);
            if (idx === -1) return;
            const wasActive = canvas.getActiveObject() === oldObj;
	            newObj.id = oldObj.id || newObj.id || App.batch._newId();
	            newObj.batchInstanceId = oldObj.batchInstanceId;
	            newObj.templateObjectId = oldObj.templateObjectId;
	            newObj.batchLabelOrigin = oldObj.batchLabelOrigin;
            newObj.dataBinding = oldObj.dataBinding;
            newObj.rawContent = oldObj.rawContent;
            newObj.isSerialNumber = oldObj.isSerialNumber;
            newObj.serialConfig = oldObj.serialConfig;
            newObj.isDynamicDate = oldObj.isDynamicDate;
            newObj.dateConfig = oldObj.dateConfig;
            newObj.isDynamicPageNum = oldObj.isDynamicPageNum;
            newObj.pageConfig = oldObj.pageConfig;
            const wasHistoryLocked = App.history.locked;
            App.history.locked = true;
            App.state.isReplacingObject = true;
            try {
              canvas.remove(oldObj);
              canvas.insertAt(newObj, idx, false);
              if (wasActive) {
                canvas.setActiveObject(newObj);
              }
            } finally {
              App.history.locked = wasHistoryLocked;
              App.state.isReplacingObject = false;
            }

            if (!wasHistoryLocked) {
              App.history.saveState();
            }
          },
          _finalizeLayerOrder: function () {
            const list = document.getElementById("layerList");
            const gridObjects = App.canvas.getObjects().filter((o) => o.isGrid);
            const domOrderObjs = Array.from(list.children)
              .map((div) => div.fabricObj)
              .filter((o) => o);
            const newStackOrder = domOrderObjs.reverse();
            App.canvas._objects = [...gridObjects, ...newStackOrder];
            App.canvas.requestRenderAll();
            App.history.saveState();
          },
          showLoading: (m, options = {}) => {
            const el = document.getElementById("loadingOverlay");
            if (!el) return;
            const textEl = document.getElementById("loadingText") || el.querySelector("p");
            if (textEl) textEl.innerText = m || "";
            const progressEl = el.querySelector("#loadingProgress");
            const progressText = el.querySelector("#loadingProgressText");
            const progressBar = el.querySelector("#loadingProgressBar");
            const progressTrack = el.querySelector("#loadingProgressTrack");
            if (progressEl && progressText && progressBar) {
              const info = PaperStudioPure.computeTaskProgress(options?.progress?.done, options?.progress?.total, options?.progress?.unit);
              if (info.determinate) {
                progressEl.classList.remove("hidden");
                progressText.innerText = info.text;
                progressBar.style.width = `${info.percent}%`;
                if (progressTrack) {
                  progressTrack.setAttribute("aria-valuenow", String(info.percent));
                  progressTrack.setAttribute("aria-valuetext", info.text);
                }
              } else {
                progressEl.classList.add("hidden");
                progressText.innerText = "";
                progressBar.style.width = "0%";
                if (progressTrack) {
                  progressTrack.setAttribute("aria-valuenow", "0");
                  progressTrack.removeAttribute("aria-valuetext");
                }
              }
            }
            const cancelBtn = el.querySelector("#loadingCancelBtn");
            if (cancelBtn) {
              if (options?.cancellable && typeof options.onCancel === "function") {
                cancelBtn.classList.remove("hidden");
                cancelBtn.disabled = options.cancelDisabled === true;
                cancelBtn.innerText = options.cancelLabel || "取消";
                cancelBtn.onclick = options.onCancel;
              } else {
                cancelBtn.classList.add("hidden");
                cancelBtn.onclick = null;
                cancelBtn.disabled = false;
              }
            }
            el.classList.remove("hidden");
          },
          hideLoading: () => {
            const el = document.getElementById("loadingOverlay");
            if (!el) return;
            el.classList.add("hidden");
            el.querySelector("#loadingProgress")?.classList.add("hidden");
            const cancelBtn = el.querySelector("#loadingCancelBtn");
            if (cancelBtn) {
              cancelBtn.onclick = null;
              cancelBtn.disabled = false;
              cancelBtn.classList.add("hidden");
            }
          },
          toggleFullScreen: () => (!document.fullscreenElement ? document.documentElement.requestFullscreen() : document.exitFullscreen()),
          showModal: (id) => {
            const el = document.getElementById(id);
            if (!el) return;
            if (el instanceof HTMLDialogElement) {
              if (!el.open) el.showModal();
              return;
            }
            el.classList.remove("hidden");
          },
          hideModal: (id) => {
            const el = document.getElementById(id);
            if (!el) return;
            if (el instanceof HTMLDialogElement) {
              if (el.open) el.close();
              return;
            }
            el.classList.add("hidden");
          },
          showHelp: () => App.ui.showModal("helpModal"),

          // 顶部下拉菜单：popover 负责 top layer / light dismiss / Esc，
          // 这里只处理定位、展开状态和点击后的收起。
          initDropdownMenus: function () {
            document.querySelectorAll(".dropdown-menu[popover]").forEach((menu) => {
              const trigger =
                menu.parentElement && menu.parentElement.querySelector(`button[commandfor="${menu.id}"]`);
              if (!trigger) return;
              let enterOnOpen = false;
              const firstItem = () => menu.querySelector("button, a, input");
              const place = () => {
                const rect = trigger.getBoundingClientRect();
                menu.style.left = `${Math.round(rect.left)}px`;
                menu.style.top = `${Math.round(rect.bottom + 4)}px`;
              };
              menu.addEventListener("beforetoggle", (e) => {
                if (e.newState !== "open") return;
                // 先隐藏，等测完尺寸再显示，避免先出现在默认位置再跳过来
                menu.style.visibility = "hidden";
                place();
              });
              menu.addEventListener("toggle", (e) => {
                if (e.newState === "closed") {
                  enterOnOpen = false;
                  trigger.setAttribute("aria-expanded", "false");
                  menu.style.visibility = "";
                  return;
                }
                const width = menu.offsetWidth;
                const height = menu.offsetHeight;
                const rect = trigger.getBoundingClientRect();
                const left = Math.max(
                  8,
                  Math.min(parseFloat(menu.style.left) || rect.left, window.innerWidth - width - 8),
                );
                let top = parseFloat(menu.style.top) || rect.bottom + 4;
                if (top + height > window.innerHeight - 8) {
                  const above = rect.top - height - 4;
                  top = above > 8 ? above : Math.max(8, window.innerHeight - height - 8);
                }
                menu.style.left = `${Math.round(left)}px`;
                menu.style.top = `${Math.round(top)}px`;
                menu.style.visibility = "visible";
                trigger.setAttribute("aria-expanded", "true");
                if (enterOnOpen) {
                  enterOnOpen = false;
                  const first = firstItem();
                  if (first) first.focus();
                }
              });
              // 点菜单项后收起；搜索框和筛选按钮保持展开
              menu.addEventListener("click", (e) => {
                if (e.target.closest("input, textarea, select, label, [data-menu-keep-open]")) return;
                if (!e.target.closest("button, a")) return;
                if (menu.matches(":popover-open")) menu.hidePopover();
              });
              // 键盘：↓ 打开并进入第一项
              trigger.addEventListener("keydown", (e) => {
                if (e.key !== "ArrowDown") return;
                e.preventDefault();
                if (!menu.matches(":popover-open")) {
                  enterOnOpen = true;
                  trigger.click();
                } else {
                  const first = firstItem();
                  if (first) first.focus();
                }
              });
            });
            // 不支持 Invoker Commands 的浏览器：手动切换 popover
            if (!("commandForElement" in HTMLButtonElement.prototype)) {
              document.addEventListener(
                "click",
                (e) => {
                  const btn = e.target.closest('button[commandfor][command="toggle-popover"]');
                  if (!btn) return;
                  const target = document.getElementById(btn.getAttribute("commandfor"));
                  if (!target || !target.hasAttribute("popover")) return;
                  e.preventDefault();
                  e.stopImmediatePropagation();
                  if (target.matches(":popover-open")) target.hidePopover();
                  else target.showPopover();
                },
                true,
              );
            }
          },

          align: function (mode) {
            const activeObj = App.canvas.getActiveObject();
            const queue = App.state.selectionQueue;
            if (!activeObj || activeObj.type !== "activeSelection" || queue.length < 2) return Utils.toast("请按住 Shift 依次点击选择对象进行对齐", "info");
            const anchor = queue[0];
            App.canvas.discardActiveObject();
            const aRect = anchor.getBoundingRect(true);
            queue.forEach((obj) => {
              if (obj === anchor) return;
              const r = obj.getBoundingRect(true);
              let dx = 0,
                dy = 0;
              if (mode === "left") dx = aRect.left - r.left;
              else if (mode === "center") dx = aRect.left + aRect.width / 2 - (r.left + r.width / 2);
              else if (mode === "right") dx = aRect.left + aRect.width - (r.left + r.width);
              if (mode === "top") dy = aRect.top - r.top;
              else if (mode === "middle") dy = aRect.top + aRect.height / 2 - (r.top + r.height / 2);
              else if (mode === "bottom") dy = aRect.top + aRect.height - (r.top + r.height);
              if (dx !== 0 || dy !== 0) {
                obj.set({
                  left: obj.left + dx,
                  top: obj.top + dy,
                });
                obj.setCoords();
              }
            });
            App.canvas
              .setActiveObject(
                new fabric.ActiveSelection(queue, {
                  canvas: App.canvas,
                }),
              )
              .requestRenderAll();
            App.history.saveState();
          },

          alignObject: function (mode) {
            const act = App.canvas.getActiveObject();
            if (!act) return;
            let areaL, areaR, areaT, areaB;
            if (this.isAlignToCanvas()) {
              areaL = 0;
              areaR = App.state.baseWidth;
              areaT = 0;
              areaB = App.state.baseHeight;
            } else {
              const cfg = App.paper.getSettings();
              areaL = cfg.marginLeft;
              areaR = App.state.baseWidth - cfg.marginRight;
              areaT = cfg.marginTop;
              areaB = App.state.baseHeight - cfg.marginBottom;
              // 纸张尺寸小于边距时版心区域会倒挂，退回纸张范围，避免对象被推出画布
              if (areaR < areaL) {
                areaL = 0;
                areaR = App.state.baseWidth;
              }
              if (areaB < areaT) {
                areaT = 0;
                areaB = App.state.baseHeight;
              }
            }
            act.setCoords();
            const r = act.getBoundingRect(true);
            let dx = 0,
              dy = 0;
            if (mode === "left") dx = areaL - r.left;
            else if (mode === "centerH") dx = areaL + (areaR - areaL) / 2 - (r.left + r.width / 2);
            else if (mode === "right") dx = areaR - (r.left + r.width);
            else if (mode === "top") dy = areaT - r.top;
            else if (mode === "middle") dy = areaT + (areaB - areaT) / 2 - (r.top + r.height / 2);
            else if (mode === "bottom") dy = areaB - (r.top + r.height);
            if (dx !== 0 || dy !== 0) {
              act
                .set({
                  left: act.left + dx,
                  top: act.top + dy,
                })
                .setCoords();
              App.canvas.requestRenderAll();
              this.updateGeo(null, null, act);
              App.history.saveState();
            }
          },

          isAlignToCanvas: function () {
            const cb = document.getElementById("alignToCanvas");
            App.state.alignToCanvas = cb ? cb.checked : true;
            return App.state.alignToCanvas;
          },

          updateAlignTitles: function () {
            const scope = this.isAlignToCanvas() ? "画布" : "版心";
            const titles = {
              left: "左对齐于",
              centerH: "水平居中于",
              right: "右对齐于",
              top: "顶对齐于",
              middle: "垂直居中于",
              bottom: "底对齐于",
            };
            Object.keys(titles).forEach((mode) => {
              const btn = document.querySelector(`button[onclick="App.ui.alignObject('${mode}')"]`);
              if (btn) btn.title = titles[mode] + scope;
            });
          },

          distribute: function (mode) {
            const act = App.canvas.getActiveObject();
            if (!act || act.type !== "activeSelection" || act.getObjects().length < 3) return Utils.toast("至少需要3个元素", "info");
            const objs = act.getObjects();
            App.canvas.discardActiveObject();
            const isH = mode === "horizontal";
            objs.sort((a, b) => (isH ? a.left - b.left : a.top - b.top));
            const first = objs[0],
              last = objs[objs.length - 1];
            const getC = (o) => (isH ? o.getCenterPoint().x : o.getCenterPoint().y);
            const step = (getC(last) - getC(first)) / (objs.length - 1);
            objs.forEach((o, i) => {
              if (i > 0 && i < objs.length - 1) o.set(isH ? "left" : "top", (isH ? o.left : o.top) + (getC(first) + step * i - getC(o))).setCoords();
            });
            App.canvas
              .setActiveObject(
                new fabric.ActiveSelection(objs, {
                  canvas: App.canvas,
                }),
              )
              .requestRenderAll();
            this.updateInspector();
            App.history.saveState();
          },
        },

        // --- 格式刷 (文字样式复制) ---
        formatPainter: {
          _snapshot: null,
          _sourceRef: null,
          _continuous: false,
          _timer: null,
          _lastWarningAt: 0,
          _previousCursor: "default",

          _isTextObject: function (obj) {
            return !!obj && ["i-text", "textbox", "text"].includes(obj.type) && !obj.isTable && !obj.group;
          },

          _cloneValue: function (value) {
            if (!value || typeof value !== "object") return value;
            try {
              return JSON.parse(JSON.stringify(value));
            } catch {
              return value;
            }
          },

          isActive: function () {
            return !!this._snapshot;
          },

          _captureFormat: function (obj) {
            return {
              fontFamily: obj.fontFamily,
              fontSize: obj.isParagraph ? obj.baseFontSize || obj.fontSize : obj.fontSize,
              fontWeight: obj.fontWeight || "normal",
              fontStyle: obj.fontStyle || "normal",
              underline: !!obj.underline,
              fill: this._cloneValue(obj.fill),
              textAlign: obj.textAlign || "left",
              lineHeight: obj.lineHeight ?? 1.16,
              charSpacing: obj.charSpacing ?? 0,
              keepWordsIntact: !!obj.keepWordsIntact,
              opacity: Number.isFinite(obj.opacity) ? obj.opacity : 1,
              textVAlign: obj.isParagraph ? obj.textVAlign || "top" : null,
            };
          },

          _readFormatState: function (obj) {
            return {
              fontFamily: obj.fontFamily,
              fontSize: obj.isParagraph ? obj.baseFontSize || obj.fontSize : obj.fontSize,
              fontWeight: obj.fontWeight || "normal",
              fontStyle: obj.fontStyle || "normal",
              underline: !!obj.underline,
              fill: this._cloneValue(obj.fill),
              textAlign: obj.textAlign || "left",
              lineHeight: obj.lineHeight ?? 1.16,
              charSpacing: obj.charSpacing ?? 0,
              keepWordsIntact: !!obj.keepWordsIntact,
              opacity: Number.isFinite(obj.opacity) ? obj.opacity : 1,
              textVAlign: obj.isParagraph ? obj.textVAlign || "top" : null,
            };
          },

          _stopTextEditing: function (obj) {
            App.ui.stopTextEditing(obj);
          },

          begin: function (opts = {}) {
            if (App.state.drawMode) App.tools.exitDraw();
            const source = App.canvas.getActiveObject();
            if (!this._isTextObject(source)) {
              Utils.toast("请先选中一个文字对象作为格式来源", "info");
              this.syncButtonState();
              return false;
            }

            this._stopTextEditing(source);
            if (!this.isActive()) {
              this._previousCursor = App.canvas.defaultCursor || "default";
            }
            this._clearTimer();
            this._sourceRef = source;
            this._continuous = !!opts.continuous;
            this._snapshot = {
              sourceId: source.id || "",
              sourceType: source.type,
              sourceIsParagraph: !!source.isParagraph,
              format: this._captureFormat(source),
            };
            App.canvas.defaultCursor = "copy";
            App.canvas.setCursor("copy");
            this.syncButtonState();
            return true;
          },

          exit: function () {
            this._clearTimer();
            this._snapshot = null;
            this._sourceRef = null;
            this._continuous = false;
            if (App.canvas) {
              const cursor = this._previousCursor || "default";
              App.canvas.defaultCursor = cursor;
              App.canvas.setCursor(cursor);
            }
            this.syncButtonState();
          },

          _clearTimer: function () {
            if (this._timer) {
              clearTimeout(this._timer);
              this._timer = null;
            }
          },

          handleButtonClick: function (event) {
            if (this.isActive()) {
              this.exit();
              return;
            }
            if (event?.detail > 1) return;
            this._clearTimer();
            this._timer = setTimeout(() => {
              this._timer = null;
              this.begin({
                continuous: false,
              });
            }, 220);
          },

          handleButtonDoubleClick: function (event) {
            event?.preventDefault();
            this._clearTimer();
            this.begin({
              continuous: true,
            });
          },

          _warn: function (message) {
            const now = Date.now();
            if (now - this._lastWarningAt < 900) return;
            this._lastWarningAt = now;
            Utils.toast(message, "info");
          },

          _applyTextAlign: function (target, textAlign) {
            target.set("textAlign", textAlign);
          },

          applyTo: function (target) {
            if (!this.isActive() || !this._isTextObject(target) || target === this._sourceRef) return false;
            if (target.lockMovementX || target.lockMovementY) return false;

            const snapshot = this._snapshot.format;
            const before = JSON.stringify(this._readFormatState(target));
            const preservedGeometry = {
              left: target.left,
              top: target.top,
              width: target.width,
              height: target.height,
              scaleX: target.scaleX,
              scaleY: target.scaleY,
              angle: target.angle,
              originX: target.originX,
              originY: target.originY,
            };
            const updates = {
              fontFamily: snapshot.fontFamily,
              fontWeight: snapshot.fontWeight,
              fontStyle: snapshot.fontStyle,
              underline: snapshot.underline,
              fill: this._cloneValue(snapshot.fill),
              lineHeight: snapshot.lineHeight,
              charSpacing: snapshot.charSpacing,
              keepWordsIntact: snapshot.keepWordsIntact,
              splitByGrapheme: !snapshot.keepWordsIntact,
              opacity: snapshot.opacity,
            };

            if (target.isParagraph) {
              updates.baseFontSize = snapshot.fontSize;
              updates.fontSize = snapshot.fontSize;
              if (this._snapshot.sourceIsParagraph) updates.textVAlign = snapshot.textVAlign;
            } else {
              updates.fontSize = snapshot.fontSize;
            }

            target.set(updates);
            this._applyTextAlign(target, snapshot.textAlign);
            target.set("dirty", true);
            if (typeof target.initDimensions === "function") target.initDimensions();
            target.set(preservedGeometry);
            target.setCoords();

            const after = JSON.stringify(this._readFormatState(target));
            if (before === after) return false;

            if (App.fontManager && typeof App.fontManager.ensureBundledFont === "function") {
              App.fontManager.ensureBundledFont(snapshot.fontFamily).then(() => {
                if (target.canvas) {
                  if (target.isParagraph && typeof target.initDimensions === "function") target.initDimensions();
                  target.set(preservedGeometry);
                  target.setCoords();
                  App.canvas.requestRenderAll();
                }
              });
            }

            App.canvas.requestRenderAll();
            App.history.saveState();
            if (!this._continuous) this.exit();
            if (App.ui) App.ui.updateInspector();
            return true;
          },

          handleCanvasMouseDown: function (event) {
            if (!this.isActive() || !App.canvas) return;
            const target = App.canvas.findTarget(event);
            if (!target || target.isGrid) return;

            event.preventDefault();
            event.stopImmediatePropagation();
            if (!this._isTextObject(target)) {
              this._warn("格式刷仅支持文字对象");
              return;
            }
            if (target === this._sourceRef) {
              this._warn("请选择其他文字对象作为格式目标");
              return;
            }
            if (target.lockMovementX || target.lockMovementY) {
              this._warn("目标文字已锁定，无法应用格式");
              return;
            }

            this._stopTextEditing(App.canvas.getActiveObject());
            App.canvas.discardActiveObject();
            App.canvas.setActiveObject(target);
            target.setCoords();
            const applied = this.applyTo(target);
            App.canvas.requestRenderAll();
            if (App.ui) App.ui.updateInspector();
            if (!applied && this.isActive()) this._warn("目标文字已具有相同格式");
          },

          syncButtonState: function () {
            const button = document.getElementById("btnFormatPainter");
            if (!button) return;
            const active = this.isActive();
            const source = App.canvas?.getActiveObject();
            const canBegin = this._isTextObject(source);
            button.disabled = !active && !canBegin;
            button.classList.toggle("bg-red-50", active);
            button.classList.toggle("text-red-600", active);
            button.classList.toggle("ring-1", active);
            button.classList.toggle("ring-red-200", active);
            button.classList.toggle("text-gray-600", !active);
            button.setAttribute("aria-pressed", String(active));
            button.title = active
              ? this._continuous
                ? "格式刷连续模式：点击文字应用，按 Esc 或再次点击退出"
                : "格式刷：点击文字应用一次，按 Esc 取消"
              : "格式刷：单击应用一次，双击连续应用（Esc 退出）";
          },
        },

        // --- 查找替换 (全画布批量操作) ---
        findReplace: {
          _mode: "text",
          _fontPickersReady: false,
          _suggestBound: false,
          _suggestions: [],
          _resultMatches: [],
          _selectedIndices: new Set(),

          open: function () {
            this.ensureFontPickers();
            this._refreshUsedFonts();
            this._refreshSuggestions();
            this._bindSuggestEvents();
            this.setMode(this._mode);
            App.ui.showModal("findReplaceModal");
            setTimeout(() => {
              const el = document.getElementById("frFind");
              if (el) el.focus();
            }, 50);
          },

          close: function () {
            App.ui.hideModal("findReplaceModal");
          },

          setMode: function (mode) {
            this._mode = mode === "font" ? "font" : "text";
            if (this._mode === "font") this._refreshUsedFonts();
            else this._refreshSuggestions();
            const textPanel = document.getElementById("frTextPanel");
            const fontPanel = document.getElementById("frFontPanel");
            const textBtn = document.getElementById("frModeTextBtn");
            const fontBtn = document.getElementById("frModeFontBtn");
            if (textPanel) textPanel.classList.toggle("hidden", this._mode !== "text");
            if (fontPanel) fontPanel.classList.toggle("hidden", this._mode !== "font");
            if (textBtn) {
              textBtn.classList.toggle("bg-white", this._mode === "text");
              textBtn.classList.toggle("shadow-sm", this._mode === "text");
              textBtn.classList.toggle("text-slate-800", this._mode === "text");
              textBtn.classList.toggle("text-slate-500", this._mode !== "text");
            }
            if (fontBtn) {
              fontBtn.classList.toggle("bg-white", this._mode === "font");
              fontBtn.classList.toggle("shadow-sm", this._mode === "font");
              fontBtn.classList.toggle("text-slate-800", this._mode === "font");
              fontBtn.classList.toggle("text-slate-500", this._mode !== "font");
            }
            this.clearResult();
          },

          ensureFontPickers: function () {
            if (this._fontPickersReady || typeof FontPicker === "undefined") return;
            const source = document.getElementById("propFont");
            ["frFontFrom", "frFontTo"].forEach((id) => {
              const select = document.getElementById(id);
              const container = document.getElementById(id + "Picker");
              if (!select || !container) return;
              if (source) {
                const seen = new Set([...select.options].map((o) => o.value));
                [...source.options].forEach((o) => {
                  if (!seen.has(o.value)) {
                    const opt = new Option(o.text, o.value);
                    opt.style.fontFamily = o.style.fontFamily || "";
                    select.add(opt);
                    seen.add(o.value);
                  }
                });
              }
              FontPicker.create(container, select, null);
            });
            this._fontPickersReady = true;
          },

          clearResult: function () {
            const resultEl = document.getElementById("frResult");
            if (resultEl) resultEl.classList.add("hidden");
            this._resultMatches = [];
            this._selectedIndices.clear();
            this._updateSelectedUI();
          },

          _bindSuggestEvents: function () {
            const input = document.getElementById("frFind");
            const list = document.getElementById("frSuggest");
            if (!input || !list || this._suggestBound) return;
            this._suggestBound = true;
            let activeIdx = -1;
            input.addEventListener("input", () => {
              activeIdx = -1;
              this._renderSuggestions(input.value);
            });
            input.addEventListener("focus", () => this._renderSuggestions(input.value));
            input.addEventListener("keydown", (e) => {
              const hidden = list.classList.contains("hidden");
              const items = list.querySelectorAll("button");
              if (e.key === "Escape") {
                list.classList.add("hidden");
                activeIdx = -1;
              } else if (e.key === "ArrowDown" && !hidden && items.length) {
                e.preventDefault();
                activeIdx = Math.min(activeIdx + 1, items.length - 1);
                this._highlightSuggest(items, activeIdx);
              } else if (e.key === "ArrowUp" && !hidden && items.length) {
                e.preventDefault();
                activeIdx = Math.max(activeIdx - 1, 0);
                this._highlightSuggest(items, activeIdx);
              } else if (e.key === "Enter") {
                if (!hidden && activeIdx >= 0 && items[activeIdx]) {
                  e.preventDefault();
                  this._pickSuggestion(items[activeIdx].dataset.value || "");
                } else {
                  list.classList.add("hidden");
                  this.find();
                }
              }
            });
            document.addEventListener("click", (e) => {
              if (list.contains(e.target) || e.target === input) return;
              list.classList.add("hidden");
            });
          },

          _highlightSuggest: function (items, idx) {
            items.forEach((el, i) => el.classList.toggle("bg-gray-100", i === idx));
            if (items[idx]) items[idx].scrollIntoView({ block: "nearest" });
          },

          _renderSuggestions: function (query) {
            const list = document.getElementById("frSuggest");
            if (!list) return;
            const q = (query || "").trim().toLowerCase();
            const items = this._suggestions.filter((s) => !q || s.toLowerCase().includes(q)).slice(0, 60);
            if (!items.length) {
              list.classList.add("hidden");
              return;
            }
            list.innerHTML = "";
            items.forEach((s) => {
              const row = document.createElement("button");
              row.type = "button";
              row.dataset.value = s;
              row.className = "w-full text-left px-3 py-1.5 text-sm text-slate-700 hover:bg-gray-50 truncate";
              row.textContent = s;
              row.addEventListener("mousedown", (e) => {
                e.preventDefault();
                this._pickSuggestion(s);
              });
              list.appendChild(row);
            });
            list.classList.remove("hidden");
          },

          _pickSuggestion: function (s) {
            const input = document.getElementById("frFind");
            if (input) input.value = s;
            const list = document.getElementById("frSuggest");
            if (list) list.classList.add("hidden");
            this.find();
          },

          _refreshSuggestions: function () {
            const seen = new Set();
            const arr = [];
            this._collectTargets().forEach((t) => {
              if (t.isAutoGenerated) return;
              const s = String(t.getText() || "").trim();
              if (s && !seen.has(s)) {
                seen.add(s);
                arr.push(s);
              }
            });
            arr.sort((a, b) => a.length - b.length || a.localeCompare(b));
            this._suggestions = arr.slice(0, 200);
            const list = document.getElementById("frSuggest");
            if (list) list.classList.add("hidden");
          },

          _refreshUsedFonts: function () {
            const used = [];
            const seen = new Set();
            this._collectTargets().forEach((t) => {
              const f = String(t.getFont() || "").trim();
              if (f && !seen.has(f)) {
                seen.add(f);
                used.push(f);
              }
            });
            const from = document.getElementById("frFontFrom");
            const to = document.getElementById("frFontTo");
            if (from) {
              const prev = from.value;
              from.innerHTML = "";
              if (!used.length) {
                from.add(new Option("（当前画布暂无字体）", ""));
              } else {
                used.forEach((f) => from.add(new Option(f, f)));
                if ([...from.options].some((o) => o.value === prev)) from.value = prev;
              }
              if (typeof FontPicker !== "undefined") {
                FontPicker.refresh(from);
                if (from.value) FontPicker.setValue(from, from.value);
              }
            }
            if (to) {
              const prev = to.value;
              to.innerHTML = "";
              const seenVals = new Set();
              used.forEach((f) => {
                to.add(new Option(f, f));
                seenVals.add(f);
              });
              if (used.length) to.add(new Option("--- 模板已用字体 ---", "---sep---"));
              const src = document.getElementById("propFont");
              if (src) {
                [...src.options].forEach((o) => {
                  if (o.value === "---sep---" || seenVals.has(o.value)) return;
                  const opt = new Option(o.text, o.value);
                  opt.style.fontFamily = o.style.fontFamily || "";
                  to.add(opt);
                  seenVals.add(o.value);
                });
              }
              if ([...to.options].some((o) => o.value === prev)) to.value = prev;
              if (typeof FontPicker !== "undefined") {
                FontPicker.refresh(to);
                if (to.value) FontPicker.setValue(to, to.value);
              }
            }
          },

          _updateSelectedUI: function () {
            const btn = document.getElementById("frReplaceSelectedBtn");
            const hint = document.getElementById("frSelectedHint");
            if (btn) btn.disabled = this._selectedIndices.size === 0;
            if (hint) hint.textContent = this._selectedIndices.size > 0 ? `已勾选 ${this._selectedIndices.size} 个目标` : "";
          },

          _getOptions: function () {
            return {
              matchCase: !!document.getElementById("frMatchCase")?.checked,
              wholeWord: !!document.getElementById("frWholeWord")?.checked,
            };
          },

          _buildRegex: function (find, opts) {
            const esc = String(find).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const needle = opts.wholeWord ? `(?<![\\p{L}\\p{N}_])${esc}(?![\\p{L}\\p{N}_])` : esc;
            return new RegExp(needle, opts.matchCase ? "gu" : "giu");
          },

          _countMatches: function (text, find, opts) {
            const re = this._buildRegex(find, opts);
            let n = 0;
            let m;
            while ((m = re.exec(text)) !== null) {
              n++;
              if (m.index === re.lastIndex) re.lastIndex++;
            }
            return n;
          },

          _replaceInString: function (text, find, replacement, opts) {
            return String(text).replace(this._buildRegex(find, opts), () => replacement);
          },

          _fontEqual: function (a, b) {
            return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
          },

          _snippet: function (text, find, opts) {
            text = String(text);
            const idx = opts.matchCase ? text.indexOf(find) : text.toLowerCase().indexOf(find.toLowerCase());
            if (idx === -1) return text.slice(0, 30);
            const start = Math.max(0, idx - 8);
            const end = Math.min(text.length, start + 36);
            return (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
          },

          _escapeHtml: function (s) {
            return Utils.escapeHtml(s);
          },

          _collectTargets: function () {
            const targets = [];
            const seenObjects = new Set();
            const visit = (list) => {
              list.forEach((o) => {
                if (!o || o.isBarcode || o.isGrid) return;
                if (o.type === "group" && o._objects && !o.isTable) {
                  visit(o._objects);
                  return;
                }
                if (["i-text", "textbox", "text"].includes(o.type)) {
                  let obj = o;
                  if (o.syncMode === "ref" && o.refId) {
                    const parent = App.content.findObjectBySharedId(o.refId);
                    if (parent) obj = parent;
                  }
                  if (seenObjects.has(obj)) return;
                  seenObjects.add(obj);
                  targets.push({
                    kind: "object",
                    obj,
                    isAutoGenerated: !!(obj.isDynamicDate || obj.isDynamicPageNum || obj.isSerialNumber),
                    getText: () => String(obj.rawContent !== undefined ? obj.rawContent : obj.text || ""),
                    setText: (v) => {
                      obj.rawContent = v;
                      App.content.render(obj);
                    },
                    getFont: () => obj.fontFamily || "",
                    setFont: (v) => obj.set("fontFamily", v),
                  });
                }
                if (o.isTable && o.tableData) {
                  o.tableData.cells.forEach((row) => {
                    row.forEach((cell) => {
                      if (!cell) return;
                      targets.push({
                        kind: "tableCell",
                        table: o,
                        cell,
                        getText: () => String(cell.text || ""),
                        setText: (v) => {
                          cell.text = v;
                        },
                        getFont: () => cell.fontFamily || "",
                        setFont: (v) => {
                          cell.fontFamily = v;
                        },
                      });
                    });
                  });
                }
              });
            };
            visit(App.canvas.getObjects());
            return targets;
          },

          find: function () {
            const resultEl = document.getElementById("frResult");
            const resultText = document.getElementById("frResultText");
            const listEl = document.getElementById("frMatchList");
            if (!resultEl || !resultText || !listEl) return;
            this.clearResult();

            if (this._mode === "text") {
              const find = document.getElementById("frFind").value;
              if (!find) {
                resultEl.classList.remove("hidden");
                resultText.textContent = "请输入查找内容";
                listEl.innerHTML = "";
                return;
              }
              const opts = this._getOptions();
              const targets = this._collectTargets().filter((t) => !t.isAutoGenerated);
              let total = 0;
              const matches = [];
              targets.forEach((t) => {
                const n = this._countMatches(t.getText(), find, opts);
                if (n > 0) {
                  total += n;
                  matches.push({ target: t, count: n, snippet: this._snippet(t.getText(), find, opts) });
                }
              });
              this._renderResult(resultEl, resultText, listEl, total, matches);
            } else {
              const from = document.getElementById("frFontFrom").value;
              if (!from) {
                resultEl.classList.remove("hidden");
                resultText.textContent = "请选择查找字体";
                listEl.innerHTML = "";
                return;
              }
              const matches = this._collectTargets()
                .filter((t) => this._fontEqual(t.getFont(), from))
                .map((t) => ({
                  target: t,
                  count: 1,
                  snippet: t.getText().slice(0, 28) || (t.kind === "tableCell" ? "表格单元格" : "文本对象"),
                }));
              this._renderResult(resultEl, resultText, listEl, matches.length, matches);
            }
          },

          _renderResult: function (resultEl, resultText, listEl, total, matches) {
            resultEl.classList.remove("hidden");
            this._resultMatches = matches;
            this._selectedIndices.clear();
            this._updateSelectedUI();
            const tableCells = matches.filter((m) => m.target.kind === "tableCell").length;
            resultText.textContent = `找到 ${total} 处匹配（${matches.length} 个目标${tableCells ? `，其中 ${tableCells} 个为表格单元格` : ""}），勾选后可按目标替换`;
            listEl.innerHTML = "";
            const MAX = 200;
            matches.slice(0, MAX).forEach((m, mi) => {
              const row = document.createElement("div");
              row.className = "w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center gap-2 transition cursor-pointer select-none";
              const cb = document.createElement("input");
              cb.type = "checkbox";
              cb.className = "accent-red-600 rounded shrink-0";
              cb.addEventListener("change", () => {
                if (cb.checked) this._selectedIndices.add(mi);
                else this._selectedIndices.delete(mi);
                this._updateSelectedUI();
              });
              row.innerHTML =
                `<i class="ph ${m.target.kind === "tableCell" ? "ph-table" : "ph-text-t"} text-slate-400 text-sm shrink-0"></i>` +
                `<span class="text-[11px] text-slate-400 w-9 shrink-0">${m.target.kind === "tableCell" ? "单元格" : "文本"}</span>` +
                `<span class="text-sm text-slate-700 truncate flex-1">${this._escapeHtml(m.snippet)}</span>` +
                (m.count > 1 ? `<span class="text-[10px] text-slate-400 shrink-0">×${m.count}</span>` : "");
              row.prepend(cb);
              row.addEventListener("click", (e) => {
                if (e.target === cb) return;
                this._locate(m.target);
              });
              listEl.appendChild(row);
            });
            if (matches.length > MAX) {
              const more = document.createElement("div");
              more.className = "px-3 py-2 text-xs text-slate-400";
              more.textContent = `还有 ${matches.length - MAX} 项未显示`;
              listEl.appendChild(more);
            }
          },

          _locate: function (target) {
            let obj = target.kind === "tableCell" ? target.table : target.obj;
            if (!obj) return;
            while (obj.group) obj = obj.group;
            if (App.canvas.getObjects().indexOf(obj) === -1) return;
            App.canvas.discardActiveObject();
            App.canvas.setActiveObject(obj);
            App.canvas.requestRenderAll();
            App.ui.updateInspector();
          },

          _rebuildTable: function (table) {
            if (!table || !table.isTable) return;
            const center = table.getCenterPoint();
            const preserved = {
              angle: table.angle,
              scaleX: table.scaleX,
              scaleY: table.scaleY,
              opacity: table.opacity,
            };
            const newGroup = App.tableEditor.buildFabricTable(table.tableData);
            newGroup.set({ left: center.x, top: center.y, ...preserved });
            const idx = App.canvas.getObjects().indexOf(table);
            const wasActive = App.canvas.getActiveObject() === table;
            const wasEditing = App.tableEditor.state && App.tableEditor.state.editingTarget === table;
            App.canvas.remove(table);
            App.canvas.insertAt(newGroup, idx >= 0 ? idx : undefined, true);
            if (wasActive) App.canvas.setActiveObject(newGroup);
            if (wasEditing) App.tableEditor.state.editingTarget = newGroup;
          },

          _applyReplacement: function (targets) {
            if (this._mode === "text") {
              const find = document.getElementById("frFind").value;
              const replacement = document.getElementById("frReplace").value;
              if (!find) return { ok: false, msg: "请输入查找内容" };
              const opts = this._getOptions();
              const changedTables = new Set();
              let changed = 0;
              const wasLocked = App.history.locked;
              App.history.locked = true;
              try {
                targets.forEach((t) => {
                  const before = t.getText();
                  const after = this._replaceInString(before, find, replacement, opts);
                  if (after !== before) {
                    t.setText(after);
                    changed++;
                    if (t.kind === "tableCell") changedTables.add(t.table);
                  }
                });
                changedTables.forEach((table) => this._rebuildTable(table));
              } finally {
                App.history.locked = wasLocked;
              }
              if (changed > 0) {
                App.canvas.requestRenderAll();
                App.ui.updateLayerList();
                App.history.saveState();
              }
              return { ok: true, changed };
            }
            const from = document.getElementById("frFontFrom").value;
            const to = document.getElementById("frFontTo").value;
            if (!from || !to) return { ok: false, msg: "请选择查找字体和替换字体" };
            const changedTables = new Set();
            const changedObjects = new Set();
            let changed = 0;
            const wasLocked = App.history.locked;
            App.history.locked = true;
            try {
              targets.forEach((t) => {
                if (this._fontEqual(t.getFont(), from)) {
                  t.setFont(to);
                  changed++;
                  if (t.kind === "tableCell") changedTables.add(t.table);
                  else changedObjects.add(t.obj);
                }
              });
              changedTables.forEach((table) => this._rebuildTable(table));
            } finally {
              App.history.locked = wasLocked;
            }
            if (changed > 0) {
              if (changedObjects.size > 0) App.fontManager.ensureBundledFont(to);
              App.canvas.requestRenderAll();
              App.ui.updateLayerList();
              App.history.saveState();
            }
            return { ok: true, changed };
          },

          replaceAll: function () {
            const targets = this._mode === "text"
              ? this._collectTargets().filter((t) => !t.isAutoGenerated)
              : this._collectTargets();
            const res = this._applyReplacement(targets);
            if (!res.ok) return Utils.toast(res.msg, "info");
            if (res.changed > 0) {
              Utils.toast(
                this._mode === "text"
                  ? `已替换 ${res.changed} 处文本`
                  : `已将 ${res.changed} 处字体替换为 ${document.getElementById("frFontTo").value}`,
                "success",
              );
            } else {
              Utils.toast(this._mode === "text" ? "没有匹配的文本" : "没有匹配的字体", "info");
            }
            this._clearSelection();
            this.find();
          },

          replaceSelected: function () {
            const idxs = [...this._selectedIndices].sort((a, b) => a - b);
            if (!idxs.length) return Utils.toast("请先勾选要替换的匹配项", "info");
            const targets = idxs.map((i) => this._resultMatches[i] && this._resultMatches[i].target).filter(Boolean);
            if (!targets.length) return Utils.toast("勾选的匹配项已失效，请重新查找", "info");
            const res = this._applyReplacement(targets);
            if (!res.ok) return Utils.toast(res.msg, "info");
            if (res.changed > 0) {
              Utils.toast(
                this._mode === "text"
                  ? `已替换所选 ${res.changed} 处文本`
                  : `已将所选 ${res.changed} 处字体替换为 ${document.getElementById("frFontTo").value}`,
                "success",
              );
            } else {
              Utils.toast("所选匹配项没有可替换的内容", "info");
            }
            this._clearSelection();
            this.find();
          },

          _clearSelection: function () {
            this._selectedIndices.clear();
            this._updateSelectedUI();
          },
        },

        // --- IO (导入/导出) ---
        io: {
          // 轻量输出任务状态：idle / running / cancelling / completed / failed / cancelled
          _outputTask: null,
          _lastOutputRetry: null,
          _lastOutputRecovery: null,
          _projectLoading: false,
          getOutputTaskState: function () {
            const task = this._outputTask;
            if (!task) return { status: "idle", kind: null, done: 0, total: 0, cancellable: false, phase: "", restoreFailed: false };
            return {
              status: task.status,
              kind: task.kind,
              done: task.done,
              total: task.total,
              cancellable: !!task.cancellable && task.status === "running",
              phase: task.phase || "",
              restoreFailed: !!task.restoreFailed,
            };
          },
          isOutputBusy: function () {
            const task = this._outputTask;
            return !!task && (task.status === "running" || task.status === "cancelling");
          },
          isProjectLoading: function () {
            return !!this._projectLoading;
          },
          _beginOutputTask: function (kind) {
            if (this._projectLoading) {
              if (App.ui && App.ui.notifyInteractionBusy) App.ui.notifyInteractionBusy();
              return null;
            }
            const active = this._outputTask;
            if (active && (active.status === "running" || active.status === "cancelling")) return null;
            if (App.ui && App.ui.clearNotice) App.ui.clearNotice("output");
            this._lastOutputRetry = null;
            this._lastOutputRecovery = null;
            const task = {
              kind,
              status: "running",
              cancelRequested: false,
              cancellable: true,
              phase: "prepare",
              stageLabel: "",
              currentPage: 0,
              done: 0,
              total: 0,
              progressKey: "",
            };
            this._outputTask = task;
            if (App.ui && App.ui.updateOperationState) App.ui.updateOperationState();
            return task;
          },
          _finishOutputTask: function (task, status) {
            if (!task || this._outputTask !== task) return;
            task.status = status;
            task.cancelRequested = status === "cancelling";
            task.cancellable = false;
            task.phase = status;
            if (App.ui && App.ui.updateOperationState) App.ui.updateOperationState();
          },
          _isOutputCancellation: function (error) {
            return !!(error && error.isOutputCancellation);
          },
          _outputCancelledError: function () {
            const error = new Error("已取消输出");
            error.name = "OutputCancelledError";
            error.isOutputCancellation = true;
            return error;
          },
          requestCancelOutput: function () {
            const task = this._outputTask;
            if (!task) return false;
            if (task.status === "cancelling") return true;
            if (task.status !== "running" || !task.cancellable) return false;
            task.cancelRequested = true;
            task.cancellable = false;
            task.status = "cancelling";
            task.phase = "cancelling";
            task.progressKey = "";
            if (App.ui && App.ui.showLoading) {
              App.ui.showLoading("正在取消输出...", {
                progress: task.total > 0 ? { done: task.done, total: task.total, unit: "页" } : null,
              });
            }
            if (App.ui && App.ui.updateOperationState) App.ui.updateOperationState();
            return true;
          },
          // 更新当前阶段和取消能力。一旦进入取消或不可取消阶段，不再让后续状态覆盖遮罩文案。
          _showOutputStage: function (task, label, options = {}) {
            if (!task) return;
            if (task.cancelRequested || task.status !== "running") return;
            task.stageLabel = label;
            task.phase = options.phase || "stage";
            task.cancellable = options.cancellable !== false;
            if (typeof options.done === "number") task.done = options.done;
            if (typeof options.total === "number") task.total = options.total;
            const key = `${label}|${task.done}|${task.total}|${task.cancellable}|${task.status}`;
            if (task.progressKey === key) return;
            task.progressKey = key;
            if (App.ui && App.ui.showLoading) {
              App.ui.showLoading(label, {
                progress: task.total > 0 ? { done: task.done, total: task.total, unit: "页" } : null,
                cancellable: task.cancellable,
                onCancel: task.cancellable ? () => App.io.requestCancelOutput() : null,
              });
            }
          },
          _showOutputProgress: function (task, label, done, total) {
            if (!task) return;
            task.done = done;
            task.total = total;
            if (task.cancelRequested || task.status !== "running") return;
            task.stageLabel = label;
            task.phase = "render";
            task.cancellable = true;
            const key = `${label}|${done}|${total}|${task.status}`;
            if (task.progressKey === key) return;
            task.progressKey = key;
            if (App.ui && App.ui.showLoading) {
              App.ui.showLoading(label, {
                progress: total > 0 ? { done, total, unit: "页" } : null,
                cancellable: true,
                onCancel: () => App.io.requestCancelOutput(),
              });
            }
          },
          _outputCancelGuard: function (task) {
            const own = task || null;
            const active =
              own ||
              (this._outputTask && (this._outputTask.status === "running" || this._outputTask.status === "cancelling")
                ? this._outputTask
                : null);
            if (active && active.cancelRequested) throw this._outputCancelledError();
          },
          _notifyBusyOutput: function () {
            if (this._projectLoading && App.ui && App.ui.notifyInteractionBusy) {
              App.ui.notifyInteractionBusy();
              return;
            }
            Utils.toast("已有输出任务正在进行，请稍候或先取消", "warning");
          },
          _isRestoreFailure: function (error, task) {
            return !!(error && error.outputRestoreFailed) || !!(task && task.restoreFailed);
          },
          _formatOutputFailure: function (kind, error, task) {
            const base = kind === "print" ? "打印生成失败" : "导出失败";
            const detail = error && error.message ? error.message : String(error || "未知错误");
            let stage = task && task.stageLabel ? String(task.stageLabel).replace(/^正在/, "").replace(/[.…]+$/, "") : "";
            if (task && task.phase === "render" && task.currentPage > 0 && task.total > 0) {
              stage += `（第 ${Math.min(task.currentPage, task.total)} / ${task.total} 页）`;
            }
            // 恢复画布失败时不能承诺“当前设计已保留”；明确风险并指向恢复画布/重新打开项目。
            const outcome = this._isRestoreFailure(error, task)
              ? "画布状态未能恢复，当前画布可能不完整；请先重试恢复画布，或重新打开已保存的项目。"
              : "当前设计已保留。";
            return `${base}：${stage ? "在" + stage + "时" : ""}发生错误（${detail}）。${outcome}`;
          },
          _requestReloadProject: function () {
            const input = document.getElementById("projectImportInput");
            if (input) input.click();
          },
          _outputRestoreActions: function () {
            const actions = [];
            if (typeof this._lastOutputRecovery === "function") {
              actions.push({ label: "重试恢复画布", primary: true, onClick: () => this.retryOutputRestore() });
            }
            actions.push({ label: "重新选择项目", onClick: () => this._requestReloadProject() });
            return actions;
          },
          _reportOutputFailure: function (kind, error, task) {
            const message = this._formatOutputFailure(kind, error, task);
            const restoreFailed = this._isRestoreFailure(error, task);
            this._lastOutputRecovery = restoreFailed && error && typeof error.retryRestore === "function" ? error.retryRestore : null;
            // 画布尚未恢复时不能直接重试输出，先引导恢复画布或重新打开项目。
            this._lastOutputRetry = restoreFailed ? null : { kind };
            Utils.toast(message, "error");
            if (App.ui && App.ui.setNotice) {
              App.ui.setNotice("output", {
                level: "error",
                text: message,
                actions: restoreFailed
                  ? this._outputRestoreActions()
                  : [{ label: kind === "print" ? "重试打印" : "重试导出", primary: true, onClick: () => this.retryLastOutput() }],
              });
            }
            return message;
          },
          // 再次执行输出前捕获的恢复闭包；失败时保留恢复入口，不把未恢复的画布当成正常状态继续导出。
          retryOutputRestore: async function () {
            const recovery = this._lastOutputRecovery;
            if (typeof recovery !== "function") return false;
            if (this.isOutputBusy() || this._projectLoading) {
              this._notifyBusyOutput();
              return false;
            }
            if (App.ui && App.ui.showLoading) App.ui.showLoading("正在恢复画布...");
            try {
              await recovery();
              try {
                if (App.ui && App.ui.syncAfterOperation) App.ui.syncAfterOperation();
              } catch (syncError) {
                console.warn("恢复画布后同步界面状态失败", syncError);
              }
              if (this._outputTask) this._outputTask.restoreFailed = false;
              this._lastOutputRecovery = null;
              this._lastOutputRetry = null;
              if (App.ui && App.ui.clearNotice) App.ui.clearNotice("output");
              Utils.toast("已恢复导出前的画布状态", "success");
              return true;
            } catch (error) {
              console.error("再次恢复导出前的画布状态失败", error);
              const detail = error && error.message ? error.message : String(error || "未知错误");
              const message = `恢复导出前的画布状态仍然失败（${detail}）。当前画布可能不完整，请先保存当前项目副本，再重新打开已保存的项目。`;
              Utils.toast(message, "error");
              if (App.ui && App.ui.setNotice) {
                App.ui.setNotice("output", { level: "error", text: message, actions: this._outputRestoreActions() });
              }
              return false;
            } finally {
              if (App.ui && App.ui.hideLoading) App.ui.hideLoading();
              if (App.ui && App.ui.updateOperationState) App.ui.updateOperationState();
            }
          },
          // 重试读取当前画布和导出设置，不恢复旧快照，也不清空用户之后继续做的修改。
          retryLastOutput: function () {
            const kind = this._lastOutputRetry && this._lastOutputRetry.kind;
            if (!kind) return false;
            if (this.isOutputBusy() || this._projectLoading) {
              this._notifyBusyOutput();
              return false;
            }
            if (kind === "print") return this.print();
            if (kind === "pdf") return this.exportPDF();
            if (kind === "png") return this.exportPNG();
            if (kind === "svg") return this.exportSVG();
            return false;
          },
          _getFontCss: () =>
            [...document.styleSheets]
              .flatMap((s) => {
                try {
                  return [...s.cssRules].filter((r) => r.type === CSSRule.FONT_FACE_RULE).map((r) => r.cssText);
                } catch {
                  return [];
                }
              })
              .join(""),
              
          _createPrintIframe: function (css = "") {
            const id = "print-iframe-sandbox";
            let f = document.getElementById(id);
            if (f) f.remove();
            f = document.createElement("iframe");
            f.id = id;
            f.style.cssText = "position:fixed;top:0;opacity:0;pointer-events:none;";
            document.body.appendChild(f);
            const doc = f.contentWindow.document;
            doc.open();
            doc.write(
              `<html><head><style>@page{size:${App.state.currentPaper.w}mm ${App.state.currentPaper.h}mm;margin:0}body{margin:0;display:flex;justify-content:center}${css}</style></head><body></body></html>`,
            );
            doc.close();
            return f;
          },

          _appendPrintPage: function (doc, svg, w, h) {
            const page = doc.createElement("div");
            page.style.cssText = `position:relative;width:${w}mm;height:${h}mm;overflow:hidden;break-after:page;page-break-after:always;`;
            const parsedSvg = new DOMParser().parseFromString(svg, "image/svg+xml");
            if (parsedSvg.documentElement.nodeName === "parsererror") {
              throw new Error("打印页面 SVG 解析失败");
            }
            page.appendChild(doc.importNode(parsedSvg.documentElement, true));
            doc.body.appendChild(page);
          },

           _getExportCanvas: async function (opts = {}) {
            const originalBg = App.canvas.backgroundImage;
            let shouldHideBg = false;
            if (originalBg && originalBg.printBackground === false) {
              shouldHideBg = true;
              App.canvas.backgroundImage = null;
            }
            
            const json = App.canvas.toJSON(CUSTOM_PROPS);
            if (shouldHideBg) {
              App.canvas.backgroundImage = originalBg;
            }
            if (opts.transparent) {
              delete json.background;
              delete json.overlay;
              delete json.overlayColor;
            }

            // 裁剪标记等 excludeFromExport:false 的网格线已经在上面的 JSON 中；这里只补回被 Fabric 排除的纸面辅助线，避免重复绘制。
            const grids = App.canvas
              .getObjects()
              .filter((o) => o.isGrid && !o.isCutLine && o.excludeFromExport)
              .map((o) => ({
                ...o.toObject(["stroke", "strokeWidth", "strokeDashArray", "x1", "y1", "x2", "y2"]),
                excludeFromExport: false,
              }));
            json.objects =[...grids, ...json.objects];
            const tC = new fabric.Canvas(null, {
              width: App.state.baseWidth,
              height: App.state.baseHeight,
              backgroundColor: opts.transparent ? null : App.paper.getSettings().paperBgColor,
            });
            return new Promise((resolve) => {
              tC.loadFromJSON(json, async () => {
                const processObj = (o) => {
                  if (["i-text", "text", "textbox"].includes(o.type)) {
                    o.text = App.content.compute(o);
                    if (o.fontWeight === "bold" || o.fontWeight === 700 || o.fontWeight === "bolder") {
                      o.set({
                        stroke: o.fill || "#000000",
                        strokeWidth: (o.fontSize || 14) * 0.008, 
                        strokeLineJoin: "round",
                        paintFirst: "stroke" 
                      });
                    }
                  } else if (o.type === "group" && o._objects) {
                    o._objects.forEach(processObj);
                  }
                };
                tC.getObjects().forEach(processObj);
                tC.renderAll();
                resolve(tC);
              });
            });
          },

          _captureOutputViewState: function () {
            const objects = App.canvas.getObjects().filter((o) => !o.isGrid);
            const active = App.canvas.getActiveObjects ? App.canvas.getActiveObjects() || [] : [];
            const container = document.getElementById("scrollContainer");
            const selection = active
              .filter((o) => o && !o.isGrid)
              .map((o) => ({
                id: o.id || "",
                templateObjectId: o.templateObjectId || "",
                batchInstanceId: o.batchInstanceId || "",
                index: objects.indexOf(o),
              }));
            return {
              paperType: App.state.paperType,
              labelMode: App.state.label.mode,
              labelPreviewPage: App.state.label.previewPage || 0,
              currentIndex: App.state.currentDataIndex || 0,
              activePageIndex: App.batch.state.activePageIndex || 0,
              zoom: Number(App.state.zoom),
              vpt: Array.isArray(App.canvas.viewportTransform) ? App.canvas.viewportTransform.slice() : null,
              scrollLeft: container ? container.scrollLeft : 0,
              scrollTop: container ? container.scrollTop : 0,
              hasUnsavedChanges: !!App.state.hasUnsavedChanges,
              selection,
            };
          },

          _restoreOutputSelection: function (records) {
            const canvas = App.canvas;
            canvas.discardActiveObject();
            const objects = canvas.getObjects().filter((o) => !o.isGrid);
            const picked = [];
            (records || []).forEach((record) => {
              let match = null;
              if (record.batchInstanceId && record.templateObjectId) {
                match = objects.find((o) => o.templateObjectId === record.templateObjectId && o.batchInstanceId === record.batchInstanceId);
              }
              if (!match && record.id) match = objects.find((o) => o.id === record.id);
              if (!match && record.templateObjectId) match = objects.find((o) => o.templateObjectId === record.templateObjectId);
              if (!match && Number.isInteger(record.index) && record.index >= 0 && record.index < objects.length) match = objects[record.index];
              if (match && !picked.includes(match)) picked.push(match);
            });
            if (picked.length === 1) {
              canvas.setActiveObject(picked[0]);
            } else if (picked.length > 1 && typeof fabric !== "undefined" && fabric.ActiveSelection) {
              canvas.setActiveObject(new fabric.ActiveSelection(picked, { canvas }));
            }
            if (picked.length) {
              if (App.ui && App.ui.updateInspector) App.ui.updateInspector();
            }
            canvas.requestRenderAll();
          },

          async _restoreOutputViewState(original) {
            if (!original) return;
            const isLabel = original.paperType === "label";
            if (isLabel) {
              if (original.labelMode === "design") {
                // 单张标签模式会读取 previewPage 推算当前行，先还原页码再切回设计模式。
                App.state.label.previewPage = original.labelPreviewPage;
                if (App.state.paperType !== "label" || App.state.label.mode !== "design") {
                  await App.label.enterDesign();
                }
              } else if (original.labelMode === "preview") {
                App.state.label.previewPage = original.labelPreviewPage;
                await App.label.renderPreview();
              }
            } else {
              const isLabelPreview = App.state.paperType === "label" && App.state.label.mode === "preview";
              if (!App.state.dataSource.isUnavailable && !isLabelPreview) {
                const originalIndex = original.currentIndex;
                const moved = (App.state.currentDataIndex || 0) !== originalIndex || (App.batch.state.activePageIndex || 0) !== original.activePageIndex;
                if (moved) await App.dataSource.renderPage(originalIndex);
              }
            }
            if (Number.isFinite(original.zoom) && Math.abs((Number(App.state.zoom) || 0) - original.zoom) > 1e-6) {
              App.zoom.apply(original.zoom);
            }
            if (original.vpt) App.canvas.setViewportTransform(original.vpt.slice());
            // autoFit 会用定时器微调滚动位置；等待它结束后再精确还原用户的滚动位置。
            await new Promise((resolve) => setTimeout(resolve, 0));
            if (original.vpt) App.canvas.setViewportTransform(original.vpt.slice());
            const container = document.getElementById("scrollContainer");
            if (container) {
              container.scrollLeft = original.scrollLeft;
              container.scrollTop = original.scrollTop;
            }
            App.state.hasUnsavedChanges = original.hasUnsavedChanges;
            this._restoreOutputSelection(original.selection);
            App.canvas.requestRenderAll();
          },

          _renderExportPages: async function (cb, opts = {}) {
            const task = opts.task || null;
            const label = opts.label || "正在生成输出内容";
            this._outputCancelGuard(task);
            const original = this._captureOutputViewState();
            const results = [];
            let pendingError = null;
            try {
              if (App.state.dataSource.isUnavailable) {
                throw new Error("关联数据源不可用，请先重新关联数据源后再输出");
              }
              const updateTasks = App.canvas.getObjects().map(async (o) => {
                if (o.isDynamicDate && o.dateConfig) {
                  o.rawContent = Utils.formatDate(new Date(), null, o.dateConfig);
                  return App.content.render(o);
                }
              });
              await Promise.all(updateTasks);
              this._outputCancelGuard(task);
              App.canvas.requestRenderAll();

              const wasLabelDesign = original.paperType === "label" && original.labelMode === "design";
              if (wasLabelDesign) {
                App.label.enterPreview();
                await new Promise((r) => setTimeout(r, 100));
                this._outputCancelGuard(task);
              }
              const isLabelLayout = App.state.paperType === "label" && (wasLabelDesign || App.state.label.mode === "preview");

              // 只渲染实际要输出的页：受“仅当前页”和“打印记录”选择影响
              const pageIndices = App.dataSource.getOutputPageIndices();
              const originalIndex = original.currentIndex;
              const shouldRenderCurrent = !isLabelLayout && (pageIndices.length > 1 || pageIndices[0] !== originalIndex);
              const { w, h } = App.state.currentPaper;
              for (let i = 0; i < pageIndices.length; i++) {
                this._outputCancelGuard(task);
                if (task) task.currentPage = i + 1;
                this._showOutputProgress(task, label, i, pageIndices.length);
                const pageIndex = pageIndices[i];
                if (isLabelLayout) {
                  App.state.label.previewPage = pageIndex;
                  await App.label.renderPreview();
                } else if (shouldRenderCurrent) {
                  await App.dataSource.renderPage(pageIndex);
                }

                // 该页渲染完成后立刻采集内容索引，整批输出都能被检索到
                await App.printHistory.captureCurrentCanvas();

                this._outputCancelGuard(task);
                const result = await cb(i, pageIndices.length, { w, h });
                this._showOutputProgress(task, label, i + 1, pageIndices.length);
                if (result !== undefined) results.push(result);
                // 让出主线程，使取消按钮点击能与下一页渲染交错执行
                await new Promise((resolve) => setTimeout(resolve, 0));
              }
              this._outputCancelGuard(task);
            } catch (error) {
              pendingError = error;
            }
            if (task && task.status === "running") {
              if (!pendingError) {
                // 正常生成结束后，恢复画布阶段仍可取消；恢复成功后还会再次检查取消状态才允许提交输出。
                this._showOutputStage(task, "正在恢复画布...", { cancellable: true, phase: "restore" });
              } else {
                // 已经失败的输出先保留失败阶段/页数用于提示文案；恢复阶段只关闭取消并更新遮罩。
                task.cancellable = false;
                task.progressKey = "";
                if (App.ui && App.ui.showLoading) {
                  App.ui.showLoading("正在恢复画布...", {
                    progress: task.total > 0 ? { done: task.done, total: task.total, unit: "页" } : null,
                  });
                }
              }
            }
            try {
              await this._restoreOutputViewState(original);
            } catch (restoreError) {
              console.error("恢复导出前的画布状态失败", restoreError);
              const restoreMessage = restoreError && restoreError.message ? restoreError.message : String(restoreError || "未知错误");
              let restoreFailure;
              if (!pendingError) {
                restoreFailure = new Error(restoreMessage);
              } else if (this._isOutputCancellation(pendingError)) {
                // 取消不能掩盖恢复失败：画布没有恢复时必须按失败处理，不能提示“当前设计已保留”。
                restoreFailure = new Error("取消输出后恢复画布状态失败：" + restoreMessage);
              } else {
                restoreFailure = new Error(pendingError.message + "；恢复画布状态失败：" + restoreMessage);
              }
              restoreFailure.cause = restoreError;
              restoreFailure.outputRestoreFailed = true;
              restoreFailure.retryRestore = async () => {
                await this._restoreOutputViewState(original);
              };
              if (task) task.restoreFailed = true;
              pendingError = restoreFailure;
            }
            if (pendingError) throw pendingError;
            // 恢复期间点击的取消在画布恢复完成后生效：阻止保存/下载，并走正常取消收尾。
            this._outputCancelGuard(task);
            return results;
          },

          _downloadBlob: function (blob, fileName) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 10000);
          },

          _pageSVG: function (vC, extra = {}) {
            vC.setViewportTransform([1, 0, 0, 1, 0, 0]);
            return vC.toSVG({
              suppressPreamble: true,
              viewBox: { x: 0, y: 0, width: App.state.baseWidth, height: App.state.baseHeight },
              ...extra,
            });
          },

          print: async function () {
            const task = this._beginOutputTask("print");
            if (!task) return this._notifyBusyOutput();
            let historyEntry = null;
            let printFrame = null;
            let handedToPrint = false;
            let status = "failed";
            try {
              this._showOutputStage(task, "正在生成打印内容...", { cancellable: true });
              historyEntry = await App.printHistory.begin("print");
              this._outputCancelGuard(task);
              const css = this._getFontCss() + " body { display: block !important; margin: 0; } @page { margin: 0; }";
              printFrame = this._createPrintIframe(css);
              const printDoc = printFrame.contentWindow.document;
              const { w, h } = App.state.currentPaper;
              App.printHistory.startCapture();
              await this._renderExportPages(async () => {
                const vC = await this._getExportCanvas();
                try {
                  const svg = this._pageSVG(vC);
                  this._appendPrintPage(printDoc, svg, w, h);
                } finally {
                  if (vC && typeof vC.dispose === "function") vC.dispose();
                }
              }, { task, label: "正在生成打印内容" });

              // 页面内容已生成完毕，交给浏览器准备打印对话框后不再接受取消。
              this._showOutputStage(task, "正在准备打印...", { cancellable: false, phase: "commit" });
              this._outputCancelGuard(task);
              await App.printHistory.endCapture(historyEntry && historyEntry.id);

              await new Promise((resolve) => {
                printFrame.contentWindow.requestAnimationFrame(() => printFrame.contentWindow.requestAnimationFrame(resolve));
              });
              printFrame.contentWindow.print();
              handedToPrint = true;
              App.printHistory.attachPrintLifecycle(printFrame, historyEntry);
              status = "completed";
              this._lastOutputRetry = null;
            } catch (e) {
              // 失败的打印不应留下半成品 iframe，也不能挡住当前画布。
              if (printFrame && !handedToPrint) {
                try {
                  printFrame.remove();
                } catch (cleanupError) {}
              }
              if (this._isOutputCancellation(e)) {
                status = "cancelled";
                this._lastOutputRetry = null;
                Utils.toast("已取消打印内容生成，当前设计已保留");
                try {
                  if (historyEntry) await App.printHistory.settle(historyEntry.id, "cancelled");
                  else await App.printHistory.log("print", { status: "cancelled" });
                } catch (historyError) {
                  console.error("记录取消的打印任务失败", historyError);
                }
              } else {
                status = "failed";
                this._reportOutputFailure("print", e, task);
                try {
                  if (historyEntry) {
                    await App.printHistory.settle(historyEntry.id, "failed", { error: e.message });
                  } else {
                    await App.printHistory.log("print", { status: "failed", error: e.message });
                  }
                } catch (historyError) {
                  console.error("记录失败的打印任务失败", historyError);
                }
              }
            } finally {
              // 失败或异常时丢弃未提交的内容采集缓冲
              try {
                const cleanup = App.printHistory.endCapture(null);
                if (cleanup && typeof cleanup.catch === "function") cleanup.catch((error) => console.warn("清理打印采集缓冲失败", error));
              } catch (cleanupError) {
                console.warn("清理打印采集缓冲失败", cleanupError);
              }
              this._finishOutputTask(task, status);
              App.ui.hideLoading();
              if (App.ui.syncAfterOperation) App.ui.syncAfterOperation();
            }
          },

          exportPDF: async function () {
            const task = this._beginOutputTask("pdf");
            if (!task) return this._notifyBusyOutput();
            let status = "failed";
            try {
              if (App.ui.clearNotice) App.ui.clearNotice("output-font");
              const usedFonts = new Set();
              usedFonts.add("SourceHanSerifCN-Bold");
              App.canvas.getObjects().forEach((o) => {
                if (["i-text", "textbox", "text"].includes(o.type) && o.fontFamily) {
                  usedFonts.add(o.fontFamily);
                }
                if (o.isTable && o.tableData && o.tableData.cells) {
                  o.tableData.cells.flat().forEach((cell) => {
                    if (cell && cell.fontFamily) usedFonts.add(cell.fontFamily);
                  });
                }
              });
              if (App.fontManager.availableFonts.length === 0) {
                this._showOutputStage(task, "正在读取系统字体...", { cancellable: true });
                await App.fontManager.queryLocalFonts();
                this._outputCancelGuard(task);
              }

              this._showOutputStage(task, "正在准备 PDF...", { cancellable: true });
              this._outputCancelGuard(task);
              const { w, h } = App.state.currentPaper;
              const orientation = w > h ? "l" : "p";
              const pdf = new window.jspdf.jsPDF({
                orientation: orientation,
                unit: "mm",
                format: [w, h],
                compress: true,
              });
              this._showOutputStage(task, "正在渲染 PDF 字体...", { cancellable: true });
              try {
                await App.fontManager.applyToJsPDF(pdf, Array.from(usedFonts));
                this._outputCancelGuard(task);
              } catch (fontErr) {
                if (this._isOutputCancellation(fontErr)) throw fontErr;
                if (task.cancelRequested) throw this._outputCancelledError();
                console.warn("字体应用到 PDF 失败:", fontErr);
                if (App.ui.setNotice) {
                  App.ui.setNotice("output-font", {
                    level: "warning",
                    text:
                      "部分字体未能嵌入 PDF：" +
                      (fontErr?.message || "字体不可用") +
                      "。可调整对应文字的字体后重新导出。",
                    actions: [{ label: "重新导出 PDF", primary: true, onClick: () => App.io.exportPDF() }],
                  });
                }
              }
              this._outputCancelGuard(task);

              const settings = App.paper.getSettings();
              const typeLabel = App.paper.defaults[settings.type]?.label || "设计稿";
              let pageCount = 0;
              App.printHistory.startCapture();
              await this._renderExportPages(async (i) => {
                pageCount++;
                const vC = await this._getExportCanvas();
                try {
                  const svg = this._pageSVG(vC);
                  if (i > 0) pdf.addPage([w, h], orientation);
                  await pdf.svg(new DOMParser().parseFromString(svg, "image/svg+xml").documentElement, {
                    x: 0,
                    y: 0,
                    width: w,
                    height: h,
                  });
                } finally {
                  if (vC && typeof vC.dispose === "function") vC.dispose();
                }
              }, { task, label: "正在导出 PDF" });

              this._showOutputStage(task, "正在保存 PDF...", { cancellable: false, phase: "save" });
              const fileName = `${typeLabel}_${Date.now()}.pdf`;
              pdf.save(fileName);
              Utils.toast(`PDF 导出成功 (${pageCount} 页)`);
              status = "completed";
              this._lastOutputRetry = null;
              try {
                const pdfEntry = await App.printHistory.log("pdf", { pages: Math.max(1, pageCount) });
                await App.printHistory.endCapture(pdfEntry && pdfEntry.id);
              } catch (historyError) {
                console.error("记录 PDF 导出历史失败", historyError);
                try {
                  const cleanup = App.printHistory.endCapture(null);
                  if (cleanup && typeof cleanup.catch === "function") cleanup.catch(() => {});
                } catch (cleanupError) {}
              }
            } catch (e) {
              if (this._isOutputCancellation(e)) {
                status = "cancelled";
                this._lastOutputRetry = null;
                Utils.toast("已取消导出，当前设计已保留");
              } else {
                status = "failed";
                this._reportOutputFailure("pdf", e, task);
                try {
                  await App.printHistory.log("pdf", { status: "failed", error: e.message });
                } catch (historyError) {
                  console.error("记录 PDF 导出失败历史失败", historyError);
                }
              }
            } finally {
              try {
                if (App.fontManager && typeof App.fontManager.clearCache === "function") App.fontManager.clearCache();
              } catch (fontCleanupError) {
                console.warn("清理字体缓存失败", fontCleanupError);
              }
              try {
                const cleanup = App.printHistory.endCapture(null);
                if (cleanup && typeof cleanup.catch === "function") cleanup.catch((error) => console.warn("清理 PDF 采集缓冲失败", error));
              } catch (cleanupError) {
                console.warn("清理 PDF 采集缓冲失败", cleanupError);
              }
              this._finishOutputTask(task, status);
              App.ui.hideLoading();
              if (App.ui.syncAfterOperation) App.ui.syncAfterOperation();
            }
          },

          setPngScale: function (n) {
            const input = document.getElementById("pngScale");
            if (input) input.value = n;
            this.updatePngSizeHint();
          },

          updatePngSizeHint: function () {
            const scale = parseFloat(document.getElementById("pngScale")?.value) || 1;
            const el = document.getElementById("pngSizeHint");
            if (el) {
              const size = PaperStudioPure.computeScaledPixelSize(App.state.baseWidth, App.state.baseHeight, scale);
              el.innerText = `${size.width} × ${size.height} px`;
            }
          },

          exportPNG: async function () {
            const task = this._beginOutputTask("png");
            if (!task) return this._notifyBusyOutput();
            let status = "failed";
            try {
              const scale = parseFloat(document.getElementById("pngScale")?.value) || 1;
              const transparent = document.getElementById("pngTransparent")?.checked !== false;
              this._showOutputStage(task, `正在导出 PNG (${scale}x)...`, { cancellable: true });
              const settings = App.paper.getSettings();
              const typeLabel = App.paper.defaults[settings.type]?.label || "设计稿";
              App.printHistory.startCapture();
              const blobs = await this._renderExportPages(async () => {
                const vC = await this._getExportCanvas({ transparent });
                let canvasEl = null;
                try {
                  vC.setViewportTransform([1, 0, 0, 1, 0, 0]);
                  canvasEl = vC.toCanvasElement(scale);
                } finally {
                  if (vC && typeof vC.dispose === "function") vC.dispose();
                }
                if (!canvasEl) throw new Error("浏览器未能生成 PNG 图像");
                const blob = await new Promise((resolve) => canvasEl.toBlob(resolve, "image/png"));
                if (!blob) throw new Error("浏览器未能生成 PNG 图像");
                return blob;
              }, { task, label: `正在导出 PNG (${scale}x)` });

              this._showOutputStage(task, "正在保存 PNG...", { cancellable: false, phase: "save" });
              blobs.forEach((blob, i) => {
                const suffix = blobs.length > 1 ? `_${i + 1}` : "";
                const fileName = `${typeLabel}${suffix}_${scale}x${transparent ? "_透明" : ""}.png`;
                this._downloadBlob(blob, fileName);
              });
              Utils.toast(`PNG 导出成功 (${blobs.length} 页)`);
              status = "completed";
              this._lastOutputRetry = null;
              try {
                const pngEntry = await App.printHistory.log("png", { pages: Math.max(1, blobs.length), scale });
                await App.printHistory.endCapture(pngEntry && pngEntry.id);
              } catch (historyError) {
                console.error("记录 PNG 导出历史失败", historyError);
                try {
                  const cleanup = App.printHistory.endCapture(null);
                  if (cleanup && typeof cleanup.catch === "function") cleanup.catch(() => {});
                } catch (cleanupError) {}
              }
            } catch (e) {
              if (this._isOutputCancellation(e)) {
                status = "cancelled";
                this._lastOutputRetry = null;
                Utils.toast("已取消导出，当前设计已保留");
              } else {
                status = "failed";
                this._reportOutputFailure("png", e, task);
                try {
                  await App.printHistory.log("png", { status: "failed", error: e.message });
                } catch (historyError) {
                  console.error("记录 PNG 导出失败历史失败", historyError);
                }
              }
            } finally {
              try {
                const cleanup = App.printHistory.endCapture(null);
                if (cleanup && typeof cleanup.catch === "function") cleanup.catch((error) => console.warn("清理 PNG 采集缓冲失败", error));
              } catch (cleanupError) {
                console.warn("清理 PNG 采集缓冲失败", cleanupError);
              }
              this._finishOutputTask(task, status);
              App.ui.hideLoading();
              if (App.ui.syncAfterOperation) App.ui.syncAfterOperation();
            }
          },

          exportSVG: async function () {
            const task = this._beginOutputTask("svg");
            if (!task) return this._notifyBusyOutput();
            let status = "failed";
            try {
              this._showOutputStage(task, "正在导出 SVG...", { cancellable: true });
              const settings = App.paper.getSettings();
              const typeLabel = App.paper.defaults[settings.type]?.label || "设计稿";
              const { w, h } = App.state.currentPaper;
              App.printHistory.startCapture();
              const svgs = await this._renderExportPages(async () => {
                const vC = await this._getExportCanvas();
                try {
                  return '<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n' + this._pageSVG(vC, { width: w + "mm", height: h + "mm" });
                } finally {
                  if (vC && typeof vC.dispose === "function") vC.dispose();
                }
              }, { task, label: "正在导出 SVG" });

              this._showOutputStage(task, "正在保存 SVG...", { cancellable: false, phase: "save" });
              svgs.forEach((svg, i) => {
                const suffix = svgs.length > 1 ? `_${i + 1}` : "";
                const fileName = `${typeLabel}${suffix}_${Date.now()}.svg`;
                this._downloadBlob(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), fileName);
              });
              Utils.toast(`SVG 导出成功 (${svgs.length} 页)`);
              status = "completed";
              this._lastOutputRetry = null;
              try {
                const svgEntry = await App.printHistory.log("svg", { pages: Math.max(1, svgs.length) });
                await App.printHistory.endCapture(svgEntry && svgEntry.id);
              } catch (historyError) {
                console.error("记录 SVG 导出历史失败", historyError);
                try {
                  const cleanup = App.printHistory.endCapture(null);
                  if (cleanup && typeof cleanup.catch === "function") cleanup.catch(() => {});
                } catch (cleanupError) {}
              }
            } catch (e) {
              if (this._isOutputCancellation(e)) {
                status = "cancelled";
                this._lastOutputRetry = null;
                Utils.toast("已取消导出，当前设计已保留");
              } else {
                status = "failed";
                this._reportOutputFailure("svg", e, task);
                try {
                  await App.printHistory.log("svg", { status: "failed", error: e.message });
                } catch (historyError) {
                  console.error("记录 SVG 导出失败历史失败", historyError);
                }
              }
            } finally {
              try {
                const cleanup = App.printHistory.endCapture(null);
                if (cleanup && typeof cleanup.catch === "function") cleanup.catch((error) => console.warn("清理 SVG 采集缓冲失败", error));
              } catch (cleanupError) {
                console.warn("清理 SVG 采集缓冲失败", cleanupError);
              }
              this._finishOutputTask(task, status);
              App.ui.hideLoading();
              if (App.ui.syncAfterOperation) App.ui.syncAfterOperation();
            }
          },

          saveProject: function () {
            const snapshot = App.project.buildSnapshot({ includeDataSource: true });
            const typeLabel = App.paper.defaults[snapshot.settings.type]?.label || "设计稿";
            const fileName = `${typeLabel}_${Date.now()}.paper`;
            const blob = new Blob([JSON.stringify(snapshot)], { type: "application/json" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = fileName;
            a.click();
            URL.revokeObjectURL(a.href);
            Utils.toast("项目已保存");
            App.state.hasUnsavedChanges = false;
            App.draft.clearCurrent();
            App.recent.add(fileName, snapshot, blob.size);
          },

          _projectFontFamilies: function (data) {
            const families = new Set();
            const visit = (obj) => {
              if (!obj || typeof obj !== "object") return;
              if (["i-text", "textbox", "text", "i-text"].includes(obj.type) && obj.fontFamily) families.add(obj.fontFamily);
              if (obj.isTable && obj.tableData && Array.isArray(obj.tableData.cells)) {
                obj.tableData.cells.flat().forEach((cell) => {
                  if (cell && cell.fontFamily) families.add(cell.fontFamily);
                });
              }
              if (Array.isArray(obj.objects)) obj.objects.forEach(visit);
            };
            (data?.canvasData?.objects || []).forEach(visit);
            (data?.batch?.templateData?.objects || []).forEach(visit);
            return families;
          },

          // 变量绑定的图片在保存时会主动去掉临时的 blob: 地址；恢复时用占位图承接，随后由数据源加载真实图片。
          _fillImagePlaceholders: function (objects) {
            let changed = false;
            const pixel = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
            const visit = (obj) => {
              if (!obj || typeof obj !== "object") return;
              if (obj.type === "image" && obj.dataBinding?.type === "variable" && obj.src === "") {
                obj.src = pixel;
                changed = true;
              }
              if (Array.isArray(obj.objects)) obj.objects.forEach(visit);
            };
            (objects || []).forEach(visit);
            return changed;
          },

          _validateEnlivenedTree: function (sourceObjects, enlivenedObjects) {
            sourceObjects.forEach((source, index) => {
              const obj = enlivenedObjects[index];
              if (!obj) throw new Error("项目中的第 " + (index + 1) + " 个对象无法恢复");
              if (source.type === "group" && Array.isArray(source.objects)) {
                const children = Array.isArray(obj._objects) ? obj._objects : [];
                if (children.length < source.objects.length) throw new Error("组合对象内有内容无法恢复");
                this._validateEnlivenedTree(source.objects, children);
              }
            });
          },

          _preflightCanvasData: async function (canvasData, options = {}) {
            const sourceObjects = canvasData?.objects || [];
            const failed = [];
            let enlivened = [];
            try {
              enlivened = await new Promise((resolve, reject) => {
                let called = false;
                let timer = null;
                const finish = (value) => {
                  if (called) return;
                  called = true;
                  if (timer) clearTimeout(timer);
                  resolve(value);
                };
                timer = setTimeout(() => {
                  if (called) return;
                  called = true;
                  reject(new Error("对象或图片加载超时"));
                }, options.timeoutMs || 15000);
                try {
                  fabric.util.enlivenObjects(
                    sourceObjects,
                    (objects) => finish(Array.isArray(objects) ? objects : []),
                    "fabric",
                    (source, object, error) => {
                      if (error) {
                        failed.push({
                          type: source?.type || "画布",
                          message: error?.message || String(error || "恢复失败"),
                        });
                      }
                    },
                  );
                } catch (error) {
                  if (called) return;
                  called = true;
                  if (timer) clearTimeout(timer);
                  reject(error);
                }
              });
            } catch (error) {
              throw new Error("无法恢复项目对象：" + (error?.message || error));
            }
            if (failed.length) {
              const first = failed[0];
              throw new Error("无法恢复" + first.type + "对象：" + first.message);
            }
            if (enlivened.length !== sourceObjects.length) throw new Error("部分项目对象无法恢复，已取消加载");
            this._validateEnlivenedTree(sourceObjects, enlivened);
            if (!options.skipFontValidation) {
              const families = this._projectFontFamilies({ canvasData });
              for (const family of families) {
                if (family !== "SourceHanSansCN" && family !== "SourceHanSerifCN-Bold") continue;
                try {
                  await App.fontManager.ensureBundledFont(family, { strict: true });
                } catch (error) {
                  throw new Error("字体 " + family + " 加载失败：" + (error?.message || "资源不可用"));
                }
              }
            }
          },

          // 在改动当前画布、设置或数据源之前，完成结构检查、对象恢复、图片与内置字体预检。
          _prepareProjectData: async function (data, options = {}) {
            if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("文件内容不是有效的项目对象");
            let work;
            try {
              work = JSON.parse(JSON.stringify(data));
            } catch (error) {
              throw new Error("项目数据无法解析或包含无效内容");
            }
            const structureError = PaperStudioPure.getProjectLoadError(work);
            if (structureError) throw new Error(structureError);
            if (work.canvasData !== undefined && work.canvasData !== null) {
              this._fillImagePlaceholders(work.canvasData.objects);
              await this._preflightCanvasData(work.canvasData, options);
            }
            if (work.batch?.templateData?.objects) {
              this._fillImagePlaceholders(work.batch.templateData.objects);
              await this._preflightCanvasData({ objects: work.batch.templateData.objects }, options);
            }
            if (work.previewData !== undefined && work.previewData !== null) {
              this._fillImagePlaceholders(work.previewData.objects);
              await this._preflightCanvasData(work.previewData, { skipFontValidation: true });
            }
            return work;
          },

          _captureHistoryState: function () {
            const h = App.history;
            const copy = (value) => JSON.parse(JSON.stringify(value || []));
            const state = {
              stacks: Object.create(null),
              stackSizesByKey: Object.create(null),
              totalsByKey: Object.create(null),
              indicesByKey: Object.create(null),
              activeKey: h.activeKey,
              index: h.index,
              stack: copy(h.stack),
              stackSizes: copy(h.stackSizes),
              totalBytes: h.totalBytes,
              locked: !!h.locked,
            };
            Object.keys(h.stacks || {}).forEach((key) => {
              state.stacks[key] = copy(h.stacks[key]);
              state.stackSizesByKey[key] = copy(h.stackSizesByKey?.[key]);
              state.totalsByKey[key] = h.totalsByKey?.[key] || 0;
              state.indicesByKey[key] = h.indicesByKey?.[key] ?? -1;
            });
            return state;
          },

          _restoreHistoryState: function (state) {
            if (!state) return;
            const h = App.history;
            const copy = (value) => JSON.parse(JSON.stringify(value || []));
            h.stacks = Object.create(null);
            h.stackSizesByKey = Object.create(null);
            h.totalsByKey = Object.create(null);
            h.indicesByKey = Object.create(null);
            Object.keys(state.stacks || {}).forEach((key) => {
              h.stacks[key] = copy(state.stacks[key]);
              h.stackSizesByKey[key] = copy(state.stackSizesByKey[key]);
              h.totalsByKey[key] = state.totalsByKey[key] || 0;
              h.indicesByKey[key] = state.indicesByKey[key] ?? -1;
            });
            h.activeKey = state.activeKey;
            h.stack = copy(state.stack);
            h.stackSizes = copy(state.stackSizes);
            h.totalBytes = state.totalBytes || 0;
            h.index = state.index;
            h.locked = false;
            h.updateUI();
          },

          // 项目加载互斥与恢复提示：同一时间只允许一个加载事务，成功后清理对应错误。
          loadProjectData: async function (data, opts = {}) {
            if (this._projectLoading || this.isOutputBusy()) {
              this._notifyBusyOutput();
              return false;
            }
            this._projectLoading = true;
            this._lastLoadFailureMessage = "";
            if (App.ui && App.ui.updateOperationState) App.ui.updateOperationState();
            try {
              return await this._runProjectLoad(data, opts);
            } finally {
              this._projectLoading = false;
              if (App.ui && App.ui.hideLoading) App.ui.hideLoading();
              if (App.ui && App.ui.updateOperationState) App.ui.updateOperationState();
            }
          },

          // 调用方必须已持有 _projectLoading 互斥；覆盖预检、应用、失败提示和成功清理。
          _runProjectLoad: async function (data, opts = {}) {
            if (App.ui && App.ui.showLoading) App.ui.showLoading("正在校验项目内容...");
            const ok = await this._loadProjectDataInternal(data, opts);
            if (!ok) {
              const prefix = opts.errorPrefix || "项目加载失败";
              const message =
                this._lastLoadFailureMessage ||
                prefix + "，当前设计已保留：" + (this.lastLoadError || "无法读取项目");
              if (App.ui && App.ui.setNotice) {
                App.ui.setNotice("project-load", {
                  level: "error",
                  text: message,
                  dismissible: true,
                  actions: [{ label: "重新选择项目", primary: true, onClick: () => this._requestReloadProject() }],
                });
              }
            } else if (App.ui) {
              if (App.ui.clearNotice) {
                App.ui.clearNotice("project-load");
                App.ui.clearNotice("output");
                App.ui.clearNotice("output-font");
              }
              if (App.ui.clearNoticesByPrefix) App.ui.clearNoticesByPrefix("image:");
              this._lastOutputRetry = null;
              this._lastOutputRecovery = null;
            }
            return ok;
          },

          // 事务式加载：先预检和备份；应用失败时回滚到加载前的设计、历史栈和数据源状态。
          _loadProjectDataInternal: async function (data, opts = {}) {
            const prefix = opts.errorPrefix || "项目加载失败";
            const failToast = (text) => {
              this._lastLoadFailureMessage = text;
              Utils.toast(text, "error");
            };
            let prepared;
            try {
              prepared = await this._prepareProjectData(data);
            } catch (error) {
              console.error("项目预检失败", error);
              this.lastLoadError = error?.message || String(error);
              App.ui.hideLoading();
              failToast(prefix + "，当前设计已保留：" + this.lastLoadError);
              return false;
            }

            const draftBackup = {
              sessionId: App.draft._sessionId,
              suspended: App.draft._suspended,
              hasPending: App.draft.hasPending,
              lastSavedAt: App.draft.lastSavedAt,
            };
            const unsavedBackup = !!App.state.hasUnsavedChanges;
            const historyBackup = this._captureHistoryState();
            let backup;
            try {
              backup = App.project.buildSnapshot({ includeDataSource: true });
              backup.draftSessionId = draftBackup.sessionId || null;
            } catch (error) {
              console.error("无法为当前设计创建回滚快照", error);
              this.lastLoadError = error?.message || String(error);
              App.ui.hideLoading();
              failToast(prefix + "，当前设计已保留：无法创建回滚快照");
              return false;
            }

            const token = {};
            this._loadToken = token;
            let timeoutId = null;
            try {
              const applyPromise = this._applyProjectData(prepared, { ...opts, loadToken: token });
              const timeoutPromise = new Promise((resolve, reject) => {
                timeoutId = setTimeout(() => reject(new Error("加载超时，部分对象可能未能恢复")), opts.timeoutMs || 30000);
              });
              await Promise.race([applyPromise, timeoutPromise]);
              clearTimeout(timeoutId);
              timeoutId = null;
              this.lastLoadError = "";
              return true;
            } catch (error) {
              if (timeoutId) clearTimeout(timeoutId);
              console.error("项目加载失败，正在恢复原设计", error);
              this.lastLoadError = error?.message || String(error);
              if (this._loadToken === token) this._loadToken = null;
              // 释放已过期加载遗留的批量实例 busy 标记，允许回滚载入原始实例。
              if (App.batch._loading && typeof App.batch._loadingGuard === "function" && !App.batch._loadingGuard()) {
                App.batch._loading = false;
                App.batch._loadingGuard = null;
              }
              let restored = false;
              let restoreError = null;
              let rollbackToken = null;
              try {
                const rollbackData = await this._prepareProjectData(backup, { skipFontValidation: true });
                rollbackToken = {};
                this._loadToken = rollbackToken;
                await this._applyProjectData(rollbackData, {
                  markUnsaved: unsavedBackup,
                  preserveDraftSession: true,
                  suppressToast: true,
                  loadToken: rollbackToken,
                });
                restored = true;
              } catch (errorDuringRestore) {
                restoreError = errorDuringRestore;
                console.error("恢复原设计失败", errorDuringRestore);
              }
              if (rollbackToken && this._loadToken === rollbackToken) this._loadToken = null;
              if (restored) {
                this._restoreHistoryState(historyBackup);
                App.state.hasUnsavedChanges = unsavedBackup;
                App.draft._sessionId = draftBackup.sessionId;
                App.draft.hasPending = draftBackup.hasPending;
                App.draft.lastSavedAt = draftBackup.lastSavedAt;
                App.draft._setSaveStatus?.();
                if (draftBackup.hasPending) App.draft.schedule();
                if (draftBackup.suspended) App.draft.suspend();
              } else {
                App.draft.resume();
                if (restoreError) console.error("回滚异常详情", restoreError);
              }
              App.ui.hideLoading();
              failToast(
                prefix +
                  "，" +
                  (restored ? "当前设计已保留" : "原设计恢复失败，请重新打开已保存的项目文件") +
                  "：" +
                  this.lastLoadError,
              );
              return false;
            }
          },

          _applyProjectData: function (data, opts = {}) {
            // 返回 Promise，便于调用方（例如打印历史“重做”）等待画布加载完成
            return new Promise(async (resolve, reject) => {
            const token = opts.loadToken;
            let finished = false;
            const isCurrent = () => !token || this._loadToken === token;
            const fail = (error) => {
              if (finished) return;
              finished = true;
              console.error(error);
              App.paper._suspendRender = false;
              App.canvas.renderOnAddRemove = true;
              App.history.locked = false;
              App.dataSource.cancelBindingRefresh();
              reject(error);
            };
            App.formatPainter.exit();
            App.draft.suspend();
            App.ui.showLoading("正在恢复项目数据源...");
            App.dataSource.cancelBindingRefresh();
            App.history.locked = true;
            App.canvas.renderOnAddRemove = false;
            App.paper._suspendRender = true;
            App.state.isPanning = false;
            App.canvas.selection = true;
            App.canvas.defaultCursor = "default";
            App.canvas.setCursor("default");
            try {
	              App.batch.reset();
              App.state.dataSource.copyField = data.settings?.copyField || "";
	              App.state.dataSource.identityField = data.dataSource?.identityField || data.batch?.identity?.field || "";
              if (data.settings) {
                const s = data.settings;
                const setV = (id, v) => document.getElementById(id) && (document.getElementById(id).value = v);
                const setC = (id, v) => document.getElementById(id) && (document.getElementById(id).checked = v);
                setV("paperType", s.type || "ruled");
                if (s.marginTop !== undefined) setV("marginTop", Math.round(Utils.px2mm(s.marginTop)));
                if (s.marginBottom !== undefined) setV("marginBottom", Math.round(Utils.px2mm(s.marginBottom)));
                if (s.marginLeft !== undefined) setV("marginLeft", Math.round(Utils.px2mm(s.marginLeft)));
                if (s.marginRight !== undefined) setV("marginRight", Math.round(Utils.px2mm(s.marginRight)));
                setV("rowCount", s.rowCount);
                setV("gridColor", s.gridColor);
                setV("strokeWidth", s.strokeWidth);
                setV("paperBgColor", s.paperBgColor || "#ffffff");
                if (s.customW) setV("customW", s.customW);
                if (s.customH) setV("customH", s.customH);
                if (s.paperOrientation !== undefined) setC("paperOrientation", s.paperOrientation);
                if (s.type === "label") {
                  if (s.labelWidth) setV("labelWidth", s.labelWidth);
                  if (s.labelHeight) setV("labelHeight", s.labelHeight);
                  if (s.labelCols) setV("labelCols", s.labelCols);
                  if (s.labelRows) setV("labelRows", s.labelRows);
                  if (s.labelGapH !== undefined) setV("labelGapH", s.labelGapH);
                  if (s.labelGapV !== undefined) setV("labelGapV", s.labelGapV);
                  if (s.labelQuantity) setV("labelQuantity", s.labelQuantity);
                  if (s.showCropMarks !== undefined) setC("showCropMarks", s.showCropMarks);
                  if (s.fitLabelSize !== undefined) setC("fitLabelSize", s.fitLabelSize);
                }

                setC("doubleFirst", s.doubleFirst);
                setC("doubleLast", s.doubleLast);
                setC("gridDashed", s.gridDashed);
                setV("gridDashArray", s.gridDashArray);
                setC("ruledClosed", !!s.ruledClosed);
                setC("ruledClosedDouble", !!s.ruledClosedDouble);
                setC("paperDual", !!s.dual);
                setC("doubleBorder", s.doubleBorder !== undefined ? s.doubleBorder : true);
                if (s.type === "english") {
                  setV("englishOffset", Utils.px2mm(s.englishOffset || 0).toFixed(1));
                  setV("englishLineGap", Utils.px2mm(s.englishLineGap || 6).toFixed(1));
                  setV("englishGroupGap", Utils.px2mm(s.englishGroupGap || 6).toFixed(1));
                }

                setV("columnCount", s.columnCount || 12);
                setV("gridColumns", s.gridColumns || 24);
                setV("squareDash", s.squareDash || 4);
                if (s.type === "music") {
                  setV("staffCount", s.staffCount || 8);
                  setV("staffLineCount", s.staffLineCount || 5);
                }
                setV("staffLineGap", Utils.px2mm(s.staffLineGap || 3).toFixed(1));
                setV("staffGroupGap", Utils.px2mm(s.staffGroupGap || 12).toFixed(1));
                if (["tianzige", "mizige", "huizige", "jiugongge"].includes(s.type)) {
                  setV("tianSize", Utils.px2mm(s.tianSize || 20).toFixed(1));
                  setV("tianInnerScale", s.tianInnerScale ?? 0.4);
                  if (s.type === "huizige") {
                    setV("huiInnerW", Utils.px2mm(s.huiInnerW || 10).toFixed(1));
                    setV("huiInnerH", Utils.px2mm(s.huiInnerH || 10).toFixed(1));
                  }
                  if (s.type === "jiugongge") {
                    setV("jiuCols", s.jiuCols || 3);
                    setV("jiuRows", s.jiuRows || 3);
                  }
                }

                if (s.type === "dots") {
                  setV("dotSpace", Utils.px2mm(s.dotSpace || 5).toFixed(1));
                  setV("dotSize", Utils.px2mm(s.dotSize || 1).toFixed(1));
                  setC("dotStagger", !!s.dotStagger);
                }

                if (s.type === "triangle" || s.type === "hexagon") {
                  setV("geoSize", Utils.px2mm(s.geoSize || 10).toFixed(1));
                }

                if (data.paperSize) setV("paperSize", data.paperSize);
              }

	              App.batch.loadState(data.batch);
	              App.state.currentDataIndex = data.batch?.activePageIndex || 0;
	              if (data.frozenData) {
	                App.dataSource.loadFrozen(data.frozenData);
	              } else {
	                // 把守卫也挂到元数据上：即使异步封装只转发 meta、丢失第二个参数，内部恢复仍能识别自己已经过期。
	                if (data.dataSource && typeof data.dataSource === "object") {
	                  Object.defineProperty(data.dataSource, "__loadGuard", { value: isCurrent, configurable: true, writable: true });
	                }
	                await App.dataSource.syncFromProject(data.dataSource, { isCurrent });
	                // 数据源恢复可能在超时/回滚之后才结束；过期的异步恢复不得继续改纸张、数据源或画布。
	                if (finished || !isCurrent()) return;
	              }
              if (finished || !isCurrent()) return;
              // 本地数据源缺失时优先恢复保存前的当前页渲染快照；不调用 renderPage，以免用空字段覆盖绑定。
              const hasPreviewForMissing = !!(App.state.dataSource.isUnavailable && data.previewData && Array.isArray(data.previewData.objects));
              const imgDirId = (data.frozenData && data.frozenData.imgDirId) || (data.dataSource && data.dataSource.imgDirId);
              if (imgDirId) {
                App.dataSource.restoreImageDir(imgDirId);
              }
              App.paper.changeType(document.getElementById("paperType").value || "ruled", false);
              App.paper.updateSize();
              App.paper._suspendRender = false;
              App.canvas.clear();
              const done = async () => {
                if (finished || !isCurrent()) return;
                try {
                if (App.state.paperType === "label") {
                  App.state.label.mode = "design";
                  App.state.label.designContent = null;
                  App.label.updateToggleButtonUI();
                }
                App.paper.drawGrid();
                App.ui.hideModal("welcomeModal");
                App.ui.updateLayerList();
                App.canvas.getObjects().forEach((o) => {
                  if (!o.isGrid) {
                    o.set({
                      selectable: true,
                      evented: true,
                    });
                  }

                  if (["i-text", "textbox", "text"].includes(o.type)) {
                    const isDynamic = o.isDynamicDate || o.isDynamicPageNum || o.isSerialNumber || (o.dataBinding && o.dataBinding.type === "variable") || o.syncMode === "ref";
                    o.set("editable", !isDynamic);
                  }

                  if (o.isDynamicDate && o.dateConfig) {
                    o.rawContent = Utils.formatDate(new Date(), null, o.dateConfig);
                    App.content.render(o);
                  }
                });
                const fontFamilies = new Set();
                App.canvas.getObjects().forEach((o) => {
                  if (["i-text", "textbox", "text"].includes(o.type) && o.fontFamily) {
                    fontFamilies.add(o.fontFamily);
                  }
                  if (o.isTable && o.tableData && o.tableData.cells) {
                    o.tableData.cells.flat().forEach((cell) => {
                      if (cell && cell.fontFamily) fontFamilies.add(cell.fontFamily);
                    });
                  }
                });
                if (fontFamilies.size) {
                  Promise.all([...fontFamilies].map((f) => App.fontManager.ensureBundledFont(f))).then(() => {
                    if (isCurrent()) App.canvas.requestRenderAll();
                  });
                }
                // 冻结数据记录恢复后直接展示当前页的实际内容（不读取外部文件）
                if (data.frozenData && App.state.dataSource.isActive && App.state.paperType !== "label") {
                  try {
                    await App.dataSource.renderPage(App.state.currentDataIndex || 0, { isCurrent });
                  } catch (e) {
                    console.warn("恢复冻结数据失败", e);
                  }
                  if (!isCurrent()) return;
                }
                if (App.batch.state.templateData && App.state.paperType !== "label") {
                  const batchState = App.batch.state;
                  const savedActiveId = App.batch._restoreInstanceId;
                  const target = batchState.instances.find((item) => item.id === savedActiveId) || App.batch.instanceForPage(App.state.currentDataIndex || 0) || App.batch.instanceForPage(batchState.activePageIndex || 0);
                  if (target) {
                    if (hasPreviewForMissing) {
                      // 预览快照已经是保存前解析后的当前页；把它作为该实例的基线，后续仅本页编辑继续写入同一实例覆盖。
                      batchState.activeInstanceId = target.id;
                      batchState.activePageIndex = Number.isInteger(target.source?.itemIndex) ? target.source.itemIndex : batchState.activePageIndex || 0;
                      App.state.currentDataIndex = batchState.activePageIndex;
                      target._baseline = App.batch._canvasJson();
                      App.batch._restoreInstanceId = "";
                      App.ui.updateLayerList();
                      App.ui.updateInspector();
                      App.batch.updateUI();
                      App.dataSource.updateNavUI();
                    } else if (!data.frozenData) {
                      await App.batch.loadInstance(target, { isCurrent });
                      if (!isCurrent()) return;
                      App.batch._restoreInstanceId = "";
                    }
                  }
                }
                let migrated = false;
                if (App.state.batch.pendingLegacy) {
                  App.ui.hideLoading();
                  const choice = await App.batch.promptLegacyMigration();
                  if (!isCurrent()) return;
                  migrated = await App.batch.resolveLegacyMigration(choice);
                  if (!isCurrent()) return;
                }
                if (finished || !isCurrent()) return;
                App.history.reset();
                App.state.hasUnsavedChanges = !!opts.markUnsaved || !!migrated;
                App.canvas.renderOnAddRemove = true;
                App.canvas.requestRenderAll();
                App.dataSource.cancelBindingRefresh();
                App.ui.hideLoading();
                if (!opts.suppressToast) Utils.toast(migrated ? "旧版页面覆盖已迁移为模板优先模式" : "项目加载成功");
                App.draft.beginSession(data.draftSessionId || null);
                App.draft.resume();
                if (migrated) App.draft.schedule();
                if (finished || !isCurrent()) return;
                finished = true;
                resolve(true);
                } catch (error) {
                  fail(error);
                }
              };
              const canvasToLoad = hasPreviewForMissing ? data.previewData : data.canvasData;
              App.ui.showLoading("正在恢复项目对象...");
              canvasToLoad ? App.canvas.loadFromJSON(canvasToLoad, done) : done();
            } catch (e) {
              fail(e);
            }
            });
          },

          loadProject: async function (file) {
            if (!file) return false;
            if (this._projectLoading || this.isOutputBusy()) {
              this._notifyBusyOutput();
              return false;
            }
            // 从调用 file.text() 之前就持有项目加载互斥，覆盖整个文件读取阶段，迟到的第二个文件不能覆盖较新设计。
            this._projectLoading = true;
            this._lastLoadFailureMessage = "";
            if (App.ui && App.ui.updateOperationState) App.ui.updateOperationState();
            if (App.ui && App.ui.showLoading) App.ui.showLoading("正在读取项目文件...");
            try {
              let data;
              try {
                data = JSON.parse(await file.text());
              } catch (error) {
                console.error("打开项目失败", error);
                const message = "项目加载失败，当前设计已保留：文件不是有效的 JSON 格式";
                this.lastLoadError = "文件不是有效的 JSON 格式";
                Utils.toast(message, "error");
                if (App.ui && App.ui.setNotice) {
                  App.ui.setNotice("project-load", {
                    level: "error",
                    text: message,
                    actions: [{ label: "重新选择项目", primary: true, onClick: () => this._requestReloadProject() }],
                  });
                }
                return false;
              }
              const ok = await this._runProjectLoad(data);
              if (!ok) return false;
              // 最近项目只在打开成功后记录，避免把无法恢复的项目写进最近列表。
              const remember = () => App.recent.add(file.name, data, file.size);
              if ("requestIdleCallback" in window) {
                window.requestIdleCallback(remember, { timeout: 2000 });
              } else {
                setTimeout(remember, 0);
              }
              return true;
            } finally {
              this._projectLoading = false;
              if (App.ui && App.ui.hideLoading) App.ui.hideLoading();
              if (App.ui && App.ui.updateOperationState) App.ui.updateOperationState();
            }
          },

          copy: function () {
            const act = App.canvas.getActiveObject();
            if (act) {
              act.clone((c) => {
                App.state.clipboard = c;
                App.state.pasteCount = 0;
              }, CUSTOM_PROPS);
            }
          },

          paste: function () {
            if (!App.state.clipboard) return;
            App.state.pasteCount++;
            App.state.clipboard.clone((c) => {
              App.canvas.discardActiveObject();
              c.set({
                left: c.left + 20 * App.state.pasteCount,
                top: c.top + 20 * App.state.pasteCount,
                evented: true,
              });
              if (c.dataBinding) {
                c.dataBinding = JSON.parse(JSON.stringify(c.dataBinding));
              }
              if (c.dateConfig) c.dateConfig = JSON.parse(JSON.stringify(c.dateConfig));
              if (c.serialConfig) c.serialConfig = JSON.parse(JSON.stringify(c.serialConfig));
              if (c.barcodeConfig) c.barcodeConfig = JSON.parse(JSON.stringify(c.barcodeConfig));
              if (c.syncMode === "share" && c.sharedId) {
                c.syncMode = "ref";
                Utils.toast("已粘贴为引用对象");
              }

              if (c.isTable && c.tableData) {
                c.tableData = JSON.parse(JSON.stringify(c.tableData));
              }
              if (c.isSmartRect && c.cornerConfig) {
                c.cornerConfig = JSON.parse(JSON.stringify(c.cornerConfig));
              }

              if (c.type === "activeSelection") {
                c.canvas = App.canvas;
                c.forEachObject((o) => {
                  if (o.syncMode === "share" && o.sharedId) {
                    o.syncMode = "ref";
                  }
                  App.canvas.add(o);
                });
                c.setCoords();
              } else {
                App.canvas.add(c);
              }

              App.canvas.setActiveObject(c);
              if (c.syncMode === "ref" && c.sharedId) {
                App.ui.applyRefId(c.sharedId);
              }

              App.canvas.requestRenderAll();
              App.ui.updateLayerList();
              App.ui.updateInspector();
              App.history.saveState();
            }, CUSTOM_PROPS);
          },
        },
        
	        content: {
	          parseVariables: function (text, contextObj = null) {
            if (!text) return "";
            const str = String(text);
            return str.replace(/\{([^}]+)\}/g, (match, key) => {
	              const source = this.findObjectBySharedId(key, contextObj);
              if (source) {
                return this.compute(source, true);
              }
              return match;
            });
          },
          compute: function (obj, isRecursiveCall = false) {
            if (!obj) return "";
            if (isRecursiveCall && obj._isComputing) return obj.rawContent || "";
            obj._isComputing = true;
            let raw = "";
            if (obj.syncMode === "ref" && obj.refId) {
	              const parent = this.findObjectBySharedId(obj.refId, obj);
              raw = parent ? this.compute(parent, true) : "{引用丢失}";
            } else {
              raw = String(obj.rawContent !== undefined ? obj.rawContent : obj.text || "");
            }

	            let parsedRaw = this.parseVariables(raw, obj);
            let myPre = obj.prefixRaw !== undefined ? obj.prefixRaw : obj.prefix || "";
            let mySuf = obj.suffixRaw !== undefined ? obj.suffixRaw : obj.suffix || "";
	            myPre = this.parseVariables(myPre, obj);
	            mySuf = this.parseVariables(mySuf, obj);
            obj._isComputing = false;
            return myPre + parsedRaw + mySuf;
          },

	          findObjectBySharedId: function (id, contextObj = null) {
            if (!id) return null;
            const objs = App.canvas.getObjects();
	            const instanceId = contextObj?.batchInstanceId || "";
	            return objs.find(
	              (o) =>
	                o.sharedId === id &&
	                o.syncMode === "share" &&
	                (!instanceId || !o.batchInstanceId || o.batchInstanceId === instanceId),
	            );
          },

          render: async function (obj) {
            if (!obj) return;
            if (obj._isRendering) return;
            obj._isRendering = true;
            try {
              const finalString = this.compute(obj);
              if (obj.isBarcode) {
                const newConfig = { ...obj.barcodeConfig, text: finalString };
                // 批量切页时 _hydrateCanvas 已按当前行重绘；同配置的二次内容刷新直接复用，配置变化或重新载入对象后仍会重绘。
                if (!App.barcode.isRenderedConfig(obj, newConfig)) {
                  const newObj = await App.barcode.createOrUpdate(obj, newConfig);
                  App.ui._replaceObject(obj, newObj);
                }
              } else if (["i-text", "textbox", "text"].includes(obj.type)) {
                if (obj.text !== finalString) {
                  obj.set("text", finalString);
                }
                if (obj.isParagraph) obj.initDimensions();
              }

              if (obj.syncMode === "share" && obj.sharedId) {
                this.updateDependents(obj.sharedId);
              }
            } finally {
              obj._isRendering = false;
            }

            obj.setCoords();
            App.canvas.requestRenderAll();
          },

          updateDependents: function (sharedId) {
            const objs = App.canvas.getObjects();
	            const source = objs.find((o) => o.sharedId === sharedId && o.syncMode === "share");
	            const instanceId = source?.batchInstanceId || "";
            const variablePattern = new RegExp(`\\{${sharedId}\\}`);
            objs.forEach((o) => {
	              if (instanceId && o.batchInstanceId !== instanceId) return;
              if (o.syncMode === "ref" && o.refId === sharedId) {
                this.render(o);
                return;
              }

              const p = o.prefixRaw || o.prefix || "";
              const s = o.suffixRaw || o.suffix || "";
              const t = o.rawContent || o.text || "";
              if (variablePattern.test(p) || variablePattern.test(s) || variablePattern.test(t)) {
                this.render(o);
              }
            });
          },

          setRawContent: function (obj, val) {
            if (!obj) return;
            if (obj.syncMode === "ref" && obj.refId) {
	              const parent = this.findObjectBySharedId(obj.refId, obj);
              if (parent) {
                this.setRawContent(parent, val);
                return;
              } else {
                Utils.toast("关联源不存在，已转为静态文本");
                obj.syncMode = "none";
                obj.refId = null;
              }
            }

            obj.rawContent = val;
            this.render(obj);
            App.history.saveState();
          },

          setAffix: function (obj, type, val) {
            if (!obj) return;
            if (obj.rawContent === undefined || obj.rawContent === null) {
              let cleanText = String(obj.text || "");
              const oldPre = obj.prefixRaw !== undefined ? obj.prefixRaw : obj.prefix || "";
              const oldSuf = obj.suffixRaw !== undefined ? obj.suffixRaw : obj.suffix || "";
              if (oldPre && cleanText.startsWith(oldPre)) {
                cleanText = cleanText.substring(oldPre.length);
              }

              if (oldSuf && cleanText.endsWith(oldSuf)) {
                cleanText = cleanText.substring(0, cleanText.length - oldSuf.length);
              }

              obj.rawContent = cleanText;
            }

            if (type === "prefix") obj.prefixRaw = val;
            if (type === "suffix") obj.suffixRaw = val;
            obj[type] = val;
            this.render(obj);
            App.history.saveState();
          },

          getAvailableSharedIds: function () {
            const objs = App.canvas.getObjects();
            const ids = new Set();
            objs.forEach((o) => {
              if (o.syncMode === "share" && o.sharedId) {
                ids.add(o.sharedId);
              }
            });
            return Array.from(ids).sort();
          },

          getSharedValue: function (sharedId) {
            const sourceObj = this.findObjectBySharedId(sharedId);
            if (!sourceObj) return "";
            return this.compute(sourceObj);
          },
        },

        label: {
          _modeRequested: null,
          _modeBusy: null,
          _plainPreviewChain: Promise.resolve(),

          toggleMode: function () {
            if (App.state.paperType !== "label") return Promise.resolve(false);
            if (App.ui && typeof App.ui.isInteractionBusy === "function" && App.ui.isInteractionBusy()) {
              App.ui.notifyInteractionBusy();
              return Promise.resolve(false);
            }
            const target = App.state.label.mode === "design" ? "preview" : "design";
            return this._requestMode(target);
          },

          // 设计态载入画布是异步的；切换期间的新点击合并为最新目标，等当前切换结束后继续执行。
          _requestMode: function (target) {
            this._modeRequested = target;
            if (this._modeBusy) return this._modeBusy.promise;
            const token = { promise: null };
            this._modeBusy = token;
            let resolveBusy;
            token.promise = new Promise((resolve) => {
              resolveBusy = resolve;
            });
            (async () => {
              try {
                while (this._modeRequested && App.state.paperType === "label") {
                  const next = this._modeRequested;
                  this._modeRequested = null;
                  if (next === "preview") {
                    if (App.state.label.mode === "preview") continue;
                    this.enterPreview();
                    // enterPreview 会通过纸张更新排队排版；等待排版完成后再处理下一次切换，避免共享历史锁相互覆盖。
                    await this._plainPreviewChain;
                  } else {
                    if (App.state.label.mode === "design") continue;
                    await this.enterDesign();
                  }
                }
              } catch (error) {
                console.error("切换标签设计/预览模式失败", error);
                this._modeRequested = null;
                Utils.toast("切换标签模式失败，请重试", "error");
              } finally {
                if (this._modeBusy === token) this._modeBusy = null;
                resolveBusy();
              }
            })();
            return token.promise;
          },
          enterPreview: function () {
            App.formatPainter.exit();
            const json = App.canvas.toJSON(CUSTOM_PROPS);
            json.objects = json.objects.filter((o) => !o.isGrid);
	            App.batch._assignObjectIds(json.objects);
	            if (!App.batch.state.templateId) App.batch.state.templateId = App.batch._newId();
	            App.batch.state.templateData = App.batch._clone(json);
	            App.batch.state.templateRevision = Math.max(1, (App.batch.state.templateRevision || 0) + 1);
            App.history.seedTemplateBaseline();
            App.state.label.designContent = json;
            App.state.label.mode = "preview";
            const isSingleMode = document.getElementById("fitLabelSize")?.checked;
            if (isSingleMode) {
              App.state.label.previewPage = App.state.currentDataIndex || 0;
            } else {
              App.state.label.previewPage = 0;
            }

            App.paper.updateSize();
            this.updateToggleButtonUI();
          },

          enterDesign: async function () {
            App.formatPainter.exit();
            App.state.label.mode = "design";
            this.updateToggleButtonUI();
            // 设计态只编辑单个标签母版，不参与预览页的批量实例/历史；否则载入设计稿会被误当成模板新增对象。
            App.batch.state.activeInstanceId = "";
            App.batch._restoreInstanceId = "";
            const wasLocked = App.history.locked;
            App.history.locked = true;
            try {
              if (App.state.label.designContent) {
                await new Promise((resolve) => {
                  App.canvas.loadFromJSON(App.state.label.designContent, () => {
                    App.canvas.forEachObject((o) => {
                      o.selectable = true;
                      o.evented = true;
                      o.setCoords();
                    });
                    App.paper.updateSize();
                    this.updateToggleButtonUI();
                    App.ui.updateLayerList();
                    const isSingleMode = document.getElementById("fitLabelSize")?.checked;
                    if (isSingleMode) {
                      const page = App.state.label.previewPage || 0;
                      const ds = App.state.dataSource;
                      if (ds.isActive && page < ds.data.length) {
                        App.state.currentDataIndex = page;
                      }
                    }
                    resolve();
                  });
                });
                await App.dataSource.renderPage(App.state.currentDataIndex);
              } else {
                App.paper.updateSize();
                this.updateToggleButtonUI();
                await App.dataSource.renderPage(App.state.currentDataIndex);
                App.ui.updateLayerList();
              }
            } finally {
              App.history.locked = wasLocked;
            }
          },
	          renderPreview: function (opts = {}) {
              if (typeof opts.isCurrent === "function") {
                const isCurrent = opts.isCurrent;
                if (!isCurrent()) return Promise.resolve(false);
                // 已被新生命周期取代的旧排版任务不能让回滚或新加载复用其 Promise。
                if (this._renderPromise && !(this._renderGuard && !this._renderGuard())) return this._renderPromise;
                this._renderGuard = isCurrent;
                const promise = this._renderPreviewNow({ isCurrent });
                this._renderPromise = promise;
                return promise.finally(() => {
                  if (this._renderPromise === promise) {
                    this._renderPromise = null;
                    this._renderGuard = null;
                  }
                });
              }
              // 用户切页/切标签触发的普通排版串行执行，确保最后一次状态变更对应的渲染最终落盘。
              const run = async () => {
                while (this._renderPromise) {
                  try {
                    await this._renderPromise;
                  } catch (error) {}
                }
                const isCurrent = () => true;
                let activePromise = null;
                this._renderGuard = isCurrent;
                try {
                  activePromise = this._renderPreviewNow({ isCurrent });
                  this._renderPromise = activePromise;
                  return await activePromise;
                } finally {
                  if (this._renderPromise === activePromise) this._renderPromise = null;
                  if (this._renderGuard === isCurrent) this._renderGuard = null;
                }
              };
              const task = this._plainPreviewChain.catch(() => {}).then(run);
              this._plainPreviewChain = task.catch(() => {});
              return task;
	          },
	          _renderPreviewNow: async function (opts = {}) {
              const isCurrent = typeof opts.isCurrent === "function" ? opts.isCurrent : () => true;
              if (!isCurrent()) return false;
            const wasHistoryLocked = App.history.locked;
            App.history.locked = true;
	            App.batch._rendering = true;
            App.canvas.renderOnAddRemove = false;
            try {
              App.canvas.clear();
              const cfg = App.paper.getSettings();
              App.canvas.setBackgroundColor(cfg.paperBgColor || "#ffffff");
              App.canvas.backgroundImage = null;
              const designJSON = App.state.label.designContent;
              if (!designJSON) return false;
              const labelW = Utils.mm2px(cfg.labelWidth);
              const labelH = Utils.mm2px(cfg.labelHeight);
              const gapH = Utils.mm2px(cfg.labelGapH);
              const gapV = Utils.mm2px(cfg.labelGapV);
              const startX = cfg.marginLeft;
              const startY = cfg.marginTop;
              // 已按“打印记录”选择过滤；未选择时与原展开顺序一致
              const labelItems = App.dataSource.getLabelItems();
              const totalLabelCount = labelItems.length;
              const serialContext = App.tools._getLabelSerialRenderContext(labelItems);

              const itemsPerPage = Math.max(1, cfg.labelCols * cfg.labelRows);
              const totalPages = Math.max(1, Math.ceil(totalLabelCount / itemsPerPage));
              if (typeof App.state.label.previewPage === "undefined") App.state.label.previewPage = 0;
              let currentPage = App.state.label.previewPage;
              if (currentPage >= totalPages) currentPage = Math.max(0, totalPages - 1);
              App.state.label.previewPage = currentPage;
              const startItemIndex = currentPage * itemsPerPage;
              let drawnCount = 0;
              for (let r = 0; r < cfg.labelRows; r++) {
                for (let c = 0; c < cfg.labelCols; c++) {
                  const globalIndex = startItemIndex + drawnCount;
                  if (globalIndex >= totalLabelCount) break;
                  const currentX = startX + c * (labelW + gapH);
                  const currentY = startY + r * (labelH + gapV);
                  const item = labelItems[globalIndex] || { rowIndex: globalIndex, copyIndex: 0, copies: 1 };
                  await this._cloneDesignTo(designJSON, currentX, currentY, item.rowIndex, currentPage, totalPages, serialContext, {
                    copyIndex: item.copyIndex,
                    copies: item.copies,
                  }, { isCurrent });
                  if (!isCurrent()) return false;
                  drawnCount++;
                }
              }

              if (cfg.showCropMarks) {
                const lineOpts = {
                  fill: "transparent",
                  stroke: "#60a5fa",
                  strokeWidth: 0.5,
                  strokeDashArray: [4, 4],
                  selectable: false,
                  evented: false,
                  excludeFromExport: false,
                  originX: "left",
                  originY: "top",
                  isGrid: true,
                };
                for (let r = 0; r < cfg.labelRows; r++) {
                  const yTop = startY + r * (labelH + gapV);
                  const yBottom = yTop + labelH;
                  const rowStartX = startX;
                  const rowEndX = startX + cfg.labelCols * labelW + (cfg.labelCols - 1) * gapH;
                  if (r > 0 || cfg.marginTop > 0.5) App.canvas.add(new fabric.Line([rowStartX, yTop, rowEndX, yTop], lineOpts));
                  if (r < cfg.labelRows - 1 || cfg.marginBottom > 0.5) App.canvas.add(new fabric.Line([rowStartX, yBottom, rowEndX, yBottom], lineOpts));
                }
                for (let c = 0; c < cfg.labelCols; c++) {
                  const xLeft = startX + c * (labelW + gapH);
                  const xRight = xLeft + labelW;
                  const colStartY = startY;
                  const colEndY = startY + cfg.labelRows * labelH + (cfg.labelRows - 1) * gapV;
                  if (c > 0 || cfg.marginLeft > 0.5) App.canvas.add(new fabric.Line([xLeft, colStartY, xLeft, colEndY], lineOpts));
                  if (c < cfg.labelCols - 1 || cfg.marginRight > 0.5) App.canvas.add(new fabric.Line([xRight, colStartY, xRight, colEndY], lineOpts));
                }
              }

              App.dataSource.updateNavUI(currentPage, totalPages, true);
              return true;
            } finally {
              // 只有仍拥有本次排版的所有权才恢复共享状态；过期任务不能覆盖回滚后的画布标志。
              if (this._renderGuard === isCurrent) {
                App.canvas.renderOnAddRemove = true;
                App.canvas.requestRenderAll();
                App.history.locked = wasHistoryLocked;
                App.batch._rendering = false;
                this._renderGuard = null;
              }
            }
          },

          _cloneDesignTo: function (json, x, y, dataIndex, currentPage, totalPages, serialContext, copyInfo, opts = {}) {
            const isCurrent = typeof opts.isCurrent === "function" ? opts.isCurrent : () => true;
            if (!isCurrent()) return Promise.resolve(false);
            const copy = copyInfo || { copyIndex: 0, copies: 1 };
            return new Promise(async (resolve) => {
	              const instance = App.batch.instanceForLabel(dataIndex, copy.copyIndex, currentPage, totalPages);
	              const sourceJson = instance ? App.batch.resolveInstance(instance, serialContext) : json;
              if (json.backgroundImage) {
                await new Promise((r) => {
                  fabric.Image.fromObject(json.backgroundImage, (img) => {
                    if (img && isCurrent()) {
                      img.left += x;
                      img.top += y;
                      img.set({
                        selectable: false,
                        evented: false,
                        excludeFromExport: false,
                        globalCompositeOperation: "source-over",
                      });
                      App.canvas.add(img);
                      img.sendToBack();
                    }
                    r();
                  });
                });
              }

	              fabric.util.enlivenObjects(sourceJson.objects, async (objs) => {
                const processing = objs.map(async (o) => {
	                  const templateObjectId = o.id;
	                  if (instance) {
	                    o.batchInstanceId = instance.id;
	                    o.templateObjectId = templateObjectId;
	                    o.batchLabelOrigin = { x, y };
	                  }
                  o.set({
                    left: o.left + x,
                    top: o.top + y,
                  });
                  const ds = App.state.dataSource;
                  const hasData = ds.isActive && ds.data[dataIndex];
                  const prefix = o.prefix || "";
                  const suffix = o.suffix || "";
	                  if (!instance && o.isDynamicPageNum && o.pageConfig) {
                    const pageText = App.dataSource._formatPageNum(o.pageConfig, {
                      page: currentPage,
                      total: totalPages || 1,
                      copy: copy.copyIndex,
                      copies: copy.copies,
                    });
                    o.rawContent = pageText;
                    o.set("text", prefix + pageText + suffix);
                  }

	                  if (!instance && o.isSerialNumber && o.serialConfig) {
                    const serialText = App.tools._formatSerialNumber(o.serialConfig, dataIndex, serialContext);
                    o.rawContent = serialText;
                    if (!o.isBarcode) {
                      o.set("text", prefix + serialText + suffix);
                    }
                  }

	                  if (!instance && o.dataBinding && o.dataBinding.type === "variable" && hasData) {
                    const val = ds.data[dataIndex][o.dataBinding.field];
                    if (val !== undefined && val !== null) {
                      const valStr = String(val);
                      if (["i-text", "textbox", "text"].includes(o.type)) {
                        o.rawContent = valStr;
                        o.set("text", prefix + valStr + suffix);
                      }
                    }
                  }

	                  if (!instance && o.isBarcode && o.dataBinding && o.dataBinding.type === "variable" && hasData) {
                    const val = ds.data[dataIndex][o.dataBinding.field];
                    if (val !== undefined && val !== null) {
                      try {
                        const newConfig = {
                          ...o.barcodeConfig,
                          text: String(val),
                        };
                        const newBarcodeObj = await App.barcode.createOrUpdate(o, newConfig);
                        o = newBarcodeObj;
                      } catch (err) {
                        console.warn("Label generation: Barcode error", err);
                      }
                    }
                  }

	                  if (!instance && o.isTable && o.tableData && hasData) {
                    let tableChanged = false;
                    o.tableData.cells.forEach((row) => {
                      row.forEach((cell) => {
                        if (cell.dataBinding && cell.dataBinding.type === "variable") {
                          const val = ds.data[dataIndex][cell.dataBinding.field];
                          if (val !== undefined && val !== null) {
                            const valStr = String(val);
                            if (cell.text !== valStr) {
                              cell.text = valStr;
                              tableChanged = true;
                            }
                          }
                        }
                      });
                    });
                    if (tableChanged) {
                      const props = o.toObject(["left", "top", "scaleX", "scaleY", "angle", "opacity", "originX", "originY"]);
                      const newTableGroup = App.tableEditor.buildFabricTable(o.tableData);
                      newTableGroup.set(props);
                      o = newTableGroup;
                    }
                  }

	                  if (o.isBarcode && o.barcodeConfig && instance) {
	                    try {
	                      const replacement = await App.barcode.createOrUpdate(o, o.barcodeConfig);
	                      App.batch._copyObjectMeta(o, replacement);
	                      o = replacement;
	                    } catch (error) {
	                      console.warn("Label barcode render failed", error);
	                    }
	                  }

	                  if (o.isTable && o.tableData && instance) {
	                    const center = o.getCenterPoint();
	                    const replacement = App.tableEditor.buildFabricTable(o.tableData);
	                    replacement.set({
	                      left: center.x,
	                      top: center.y,
	                      angle: o.angle,
	                      scaleX: o.scaleX,
	                      scaleY: o.scaleY,
	                      opacity: o.opacity,
	                    });
	                    App.batch._copyObjectMeta(o, replacement);
	                    o = replacement;
	                  }

	                  if (instance) {
	                    o.set({
	                      selectable: true,
	                      evented: true,
	                      lockMovementX: false,
	                      lockMovementY: false,
	                      lockRotation: false,
	                      lockScalingX: false,
	                      lockScalingY: false,
	                    });
	                    if (["i-text", "textbox", "text"].includes(o.type)) o.set("editable", true);
	                  } else {
	                    o.set({
	                      selectable: false,
	                      evented: false,
	                      lockMovementX: true,
	                      lockMovementY: true,
	                      lockRotation: true,
	                      lockScalingX: true,
	                      lockScalingY: true,
	                    });
	                  }
                  if (!isCurrent()) return;
                  App.canvas.add(o);
                });
                await Promise.all(processing);
                resolve(isCurrent());
              });
            });
          },

          updateToggleButtonUI: function () {
            const btn = document.getElementById("labelModeToggle");
            const isLabel = App.state.paperType === "label";
            const toolbar = document.querySelector("header > div:nth-child(2)");
            if (!isLabel) {
              btn.classList.add("hidden");
              if (toolbar) toolbar.classList.remove("pointer-events-none");
              return;
            }

            btn.classList.remove("hidden");
            const icon = btn.querySelector("i");
            const span = btn.querySelector("span");
            if (App.state.label.mode === "design") {
              icon.className = "ph ph-eye text-base";
              span.innerText = "预览模式";
              if (toolbar) toolbar.classList.remove("pointer-events-none");
            } else {
              icon.className = "ph ph-pencil-simple text-base";
              span.innerText = "设计模式";
              if (toolbar) toolbar.classList.add("pointer-events-none");
            }
          },
        },
        
        templates: {
          data: [],
          localData: [],
          query: "",
          selected: new Set(),
          selectMode: false,
          storageKey: "paperstudio:local-templates:v1",
          init: async function () {
            try {
              const [builtInTemplates, localTemplates] = await Promise.all([
                fetch("./templates/templates.json").then((response) => response.json()),
                idbKeyval.get(this.storageKey),
              ]);
              this.data = Array.isArray(builtInTemplates) ? builtInTemplates : [];
              this.localData = Array.isArray(localTemplates) ? localTemplates : [];
              this.render();
            } catch {
              Utils.toast("模板加载失败", "error");
            }
          },

          setQuery: function (query) {
            this.query = String(query || "").trim().toLowerCase();
            this.render();
          },

          _matchesQuery: function (template) {
            if (!this.query) return true;
            return [template.name, template.desc, ...(template.tags || [])].some((value) => String(value || "").toLowerCase().includes(this.query));
          },

          _createCard: function (template, isLocal = false) {
            const card = document.createElement("div");
            card.className = "template-card relative bg-white p-3 rounded-xl border border-gray-200 cursor-pointer transition hover:border-red-300 hover:shadow-sm flex flex-col gap-2";
            const preview = document.createElement("div");
            preview.className = "h-36 bg-gray-50 rounded-lg overflow-hidden flex items-center justify-center border border-gray-100";
            const thumbnailSrc = template.thumbnail && String(template.thumbnail);
            const hasThumbnail =
              thumbnailSrc &&
              (thumbnailSrc.startsWith("data:image/") ||
                thumbnailSrc.startsWith("./") ||
                thumbnailSrc.startsWith("/") ||
                thumbnailSrc.startsWith("http://") ||
                thumbnailSrc.startsWith("https://"));
            if (hasThumbnail) {
              const image = document.createElement("img");
              image.src = thumbnailSrc;
              image.className = "h-full w-auto object-contain";
              image.alt = "模板缩略图";
              image.loading = "lazy";
              image.decoding = "async";
              image.onerror = () => {
                image.remove();
                const icon = document.createElement("i");
                icon.className = "ph ph-file-plus text-3xl text-gray-300";
                preview.appendChild(icon);
              };
              preview.appendChild(image);
            } else {
              const icon = document.createElement("i");
              icon.className = "ph ph-file-plus text-3xl text-gray-300";
              preview.appendChild(icon);
            }
            const info = document.createElement("div");
            const title = document.createElement("h3");
            title.className = "font-bold text-slate-700 text-sm truncate";
            title.textContent = template.name || "未命名模板";
            const desc = document.createElement("p");
            desc.className = "text-slate-400 text-xs line-clamp-2 min-h-[2.5em]";
            desc.textContent = template.desc || "无描述";
            info.append(title, desc);
            if (isLocal && template.tags?.length) {
              const tags = document.createElement("div");
              tags.className = "mt-1 flex flex-wrap gap-1";
              template.tags.forEach((tag) => {
                const chip = document.createElement("span");
                chip.className = "rounded bg-red-50 px-1.5 py-0.5 text-[10px] text-red-600";
                chip.textContent = tag;
                tags.appendChild(chip);
              });
              info.appendChild(tags);
            }
            card.append(preview, info);
            const select = isLocal ? document.createElement("button") : null;
            const applySelection = () => {
              if (!select) return;
              card.classList.toggle("selected", this.selected.has(template.id));
              this._updateSelectButton(select, template.id);
            };
            card.onclick = () => {
              if (this.selectMode) {
                if (isLocal) {
                  this.selected.has(template.id) ? this.selected.delete(template.id) : this.selected.add(template.id);
                  applySelection();
                  this._updateSelectionToolbar();
                } else {
                  Utils.toast("内置模板不支持选择", "info");
                }
              } else {
                this.load(template.id);
              }
            };
            if (select) {
              select.className = "absolute left-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 shadow hover:text-red-600 text-slate-300";
              select.innerHTML = '<i class="ph ph-circle text-base"></i>';
              select.onclick = (event) => {
                event.stopPropagation();
                this.selected.has(template.id) ? this.selected.delete(template.id) : this.selected.add(template.id);
                applySelection();
                this._updateSelectionToolbar();
              };
              card.appendChild(select);
              applySelection();
            }
            if (isLocal) {
              const remove = document.createElement("button");
              remove.className = "absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-slate-400 shadow hover:text-red-600";
              remove.title = "删除本地模板";
              remove.innerHTML = '<i class="ph ph-trash"></i>';
              remove.onclick = (event) => {
                event.stopPropagation();
                this.removeLocal(template.id);
              };
              card.appendChild(remove);
            }
            return card;
          },

          _updateSelectButton: function (button, id) {
            const isSelected = this.selected.has(id);
            button.title = isSelected ? "取消选择" : "选择用于导出";
            button.classList.toggle("text-red-600", isSelected);
            button.classList.toggle("text-slate-300", !isSelected);
            const icon = button.querySelector("i");
            if (icon) icon.className = `ph ${isSelected ? "ph-check-circle" : "ph-circle"} text-base`;
          },

          _visibleTemplates: function () {
            return this.localData.filter((template) => this._matchesQuery(template));
          },

          setSelectMode: function (enabled) {
            this.selectMode = !!enabled;
            if (this.selectMode) {
              const localIds = new Set(this.localData.map((template) => template.id));
              [...this.selected].forEach((id) => {
                if (!localIds.has(id)) this.selected.delete(id);
              });
            }
            this.render();
          },

          toggleSelectAll: function () {
            const visible = this._visibleTemplates();
            const allSelected = visible.length > 0 && visible.every((template) => this.selected.has(template.id));
            visible.forEach((template) => {
              if (allSelected) this.selected.delete(template.id);
              else this.selected.add(template.id);
            });
            this.render();
          },

          batchDelete: async function () {
            const targets = this.localData.filter((template) => this.selected.has(template.id));
            if (!targets.length) return Utils.toast("请先选择要删除的本地模板", "info");
            if (!window.confirm(`确定删除选中的 ${targets.length} 个本地模板吗？`)) return;
            const ids = new Set(targets.map((template) => template.id));
            this.localData = this.localData.filter((template) => !ids.has(template.id));
            ids.forEach((id) => this.selected.delete(id));
            await this._persistLocal();
            this.render();
            Utils.toast(`已删除 ${targets.length} 个本地模板`, "success");
          },

          _updateSelectionToolbar: function () {
            const bar = document.getElementById("templateSelectBar");
            const modeBtn = document.getElementById("templateSelectBtn");
            const count = this.selected.size;
            if (bar) bar.classList.toggle("hidden", !this.selectMode);
            if (modeBtn) {
              modeBtn.innerHTML = this.selectMode ? '<i class="ph ph-check text-xs"></i> 完成' : '<i class="ph ph-check-square text-xs"></i> 选择';
              modeBtn.classList.toggle("border-red-200", this.selectMode);
              modeBtn.classList.toggle("text-red-600", this.selectMode);
              modeBtn.classList.toggle("bg-red-50", this.selectMode);
              modeBtn.classList.toggle("border-gray-200", !this.selectMode);
              modeBtn.classList.toggle("text-slate-600", !this.selectMode);
            }
            const countEl = document.getElementById("templateSelectedCount");
            if (countEl) countEl.textContent = `已选 ${count} 项`;
            const allBtn = document.getElementById("templateSelectAllBtn");
            if (allBtn) {
              const visible = this._visibleTemplates();
              allBtn.textContent = visible.length > 0 && visible.every((template) => this.selected.has(template.id)) ? "取消全选" : "全选";
            }
            this._updateExportButton();
          },

          _updateExportButton: function () {
            const button = document.getElementById("exportLocalBtn");
            if (!button) return;
            const count = this.selected.size;
            button.title = count ? `导出选中的 ${count} 个模板` : "导出本地模板";
            button.classList.toggle("text-red-600", count > 0);
            button.classList.toggle("text-slate-500", count === 0);
          },

          render: function () {
            const grid = document.getElementById("templateGrid");
            if (!grid) return;
            grid.innerHTML = "";
            const appendSection = (title, templates, isLocal) => {
              if (!templates.length) return;
              const heading = document.createElement("div");
              heading.className = "col-span-2 pt-1 text-xs font-bold text-slate-500";
              heading.textContent = title;
              grid.appendChild(heading);
              templates.forEach((template) => grid.appendChild(this._createCard(template, isLocal)));
            };
            const local = this.localData.filter((template) => this._matchesQuery(template));
            const builtIn = this.data.filter((template) => this._matchesQuery(template));
            appendSection("本地模板", local, true);
            appendSection("内置模板", builtIn, false);
            if (!local.length && !builtIn.length) {
              const empty = document.createElement("p");
              empty.className = "col-span-2 py-12 text-center text-xs text-slate-400";
              empty.textContent = "未找到匹配的模板";
              grid.appendChild(empty);
            }
            this._updateSelectionToolbar();
          },

          _persistLocal: async function () {
            await idbKeyval.set(this.storageKey, this.localData);
          },

          _createProjectSnapshot: function () {
            return App.project.buildSnapshot({ includeDataSource: true });
          },

          saveCurrent: async function () {
            const name = window.prompt("模板名称", "未命名模板");
            if (name === null) return;
            const desc = window.prompt("模板描述（可留空）", "");
            if (desc === null) return;
            const tagsInput = window.prompt("标签（用逗号分隔，可留空）", "");
            if (tagsInput === null) return;
            try {
              const project = this._createProjectSnapshot();
              this.localData.unshift({
                id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                name: String(name).trim() || "未命名模板",
                desc: String(desc).trim() || "本地保存的模板",
                tags: [...new Set(String(tagsInput).split(/[,，]/).map((tag) => tag.trim()).filter(Boolean))],
                thumbnail: project.thumbnail,
                project,
                updatedAt: new Date().toISOString(),
              });
              await this._persistLocal();
              this.render();
              Utils.toast("本地模板已保存", "success");
            } catch (error) {
              console.error(error);
              Utils.toast("保存模板失败", "error");
            }
          },

          removeLocal: async function (id) {
            const template = this.localData.find((item) => item.id === id);
            if (!template || !window.confirm(`确定删除模板"${template.name}"吗？`)) return;
            this.localData = this.localData.filter((item) => item.id !== id);
            this.selected.delete(id);
            await this._persistLocal();
            this.render();
            Utils.toast("本地模板已删除");
          },

          exportLocal: async function () {
            if (this.selectMode && !this.selected.size) return Utils.toast("请先选择要导出的模板", "info");
            let targets;
            if (this.selected.size) {
              targets = [...this.localData, ...this.data].filter((template) => this.selected.has(template.id));
              if (!targets.length) return Utils.toast("没有可导出的模板", "info");
            } else {
              if (!this.localData.length) return Utils.toast("没有可导出的本地模板", "info");
              targets = this.localData.slice();
            }
            App.ui.showLoading("导出中...");
            try {
              const entries = [];
              for (const template of targets) {
                if (template.project) {
                  entries.push(template);
                } else if (template.url) {
                  try {
                    const project = await (await fetch(template.url)).json();
                    entries.push({ ...template, project });
                  } catch {
                    /* 内置模板下载失败则跳过 */
                  }
                }
              }
              if (!entries.length) return Utils.toast("导出失败", "error");
              const blob = new Blob([JSON.stringify({ format: "PaperStudioTemplatePack", version: 1, templates: entries })], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = `PaperStudio模板_${Date.now()}.paper-templates.json`;
              link.click();
              setTimeout(() => URL.revokeObjectURL(url), 0);
              Utils.toast(`已导出 ${entries.length} 个模板`, "success");
            } catch (error) {
              console.error(error);
              Utils.toast("导出失败", "error");
            } finally {
              App.ui.hideLoading();
            }
          },

          _toLocalTemplate: function (name, desc, tags, thumbnail, project) {
            return {
              id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
              name: String(name || "未命名模板").slice(0, 100),
              desc: String(desc || "本地导入的模板").slice(0, 300),
              tags: [...new Set((Array.isArray(tags) ? tags : []).map((tag) => String(tag).trim()).filter(Boolean).slice(0, 20))],
              thumbnail: String(thumbnail || "").startsWith("data:image/") ? thumbnail : "",
              project,
              updatedAt: new Date().toISOString(),
            };
          },

          _resolveConflicts: function (templates) {
            const reserved = new Set(this.localData.map((template) => template.name));
            const added = [];
            let overwritten = 0;
            let skipped = 0;
            for (const template of templates) {
              if (!reserved.has(template.name)) {
                reserved.add(template.name);
                added.push(template);
                continue;
              }
              if (window.confirm(`模板"${template.name}"已存在，是否覆盖？`)) {
                const existing = this.localData.find((item) => item.name === template.name) || added.find((item) => item.name === template.name);
                if (existing) {
                  Object.assign(existing, {
                    name: template.name,
                    desc: template.desc,
                    tags: template.tags,
                    thumbnail: template.thumbnail,
                    project: template.project,
                    updatedAt: new Date().toISOString(),
                  });
                  overwritten++;
                } else {
                  skipped++;
                }
              } else {
                skipped++;
              }
            }
            return { added, overwritten, skipped };
          },

          importLocal: async function (files) {
            const fileList = files && typeof files.length === "number" ? Array.from(files) : files ? [files] : [];
            if (!fileList.length) return;
            const pending = [];
            let failed = 0;
            for (const file of fileList) {
              try {
                const data = JSON.parse(await file.text());

                if (data.format === "PaperStudioTemplatePack" && Array.isArray(data.templates)) {
                  data.templates
                    .filter((template) => template && template.project?.canvasData && template.project?.settings)
                    .forEach((template) => {
                      pending.push(this._toLocalTemplate(template.name, template.desc, template.tags, template.thumbnail, template.project));
                    });
                  continue;
                }

                if (data.settings && data.canvasData) {
                  const baseName = String(file.name || "").replace(/\.paper$/i, "").trim() || "未命名模板";
                  const project = JSON.parse(JSON.stringify(data));
                  pending.push(this._toLocalTemplate(baseName, "从 .paper 文件导入的模板", [], project.thumbnail, project));
                  continue;
                }

                failed++;
              } catch (error) {
                console.error(error);
                failed++;
              }
            }

            if (!pending.length) {
              Utils.toast(failed ? `导入失败：${failed} 个文件无效` : "没有可导入的模板", "error");
              return;
            }

            const { added, overwritten, skipped } = this._resolveConflicts(pending);
            if (!added.length && !overwritten) {
              Utils.toast(skipped ? `已取消 ${skipped} 个重名模板` : "没有可导入的模板", "info");
              return;
            }
            if (added.length) this.localData.unshift(...added);
            await this._persistLocal();
            this.render();
            const parts = [];
            if (added.length) parts.push(`已导入 ${added.length} 个模板`);
            if (overwritten) parts.push(`覆盖 ${overwritten} 个已有模板`);
            if (skipped) parts.push(`跳过 ${skipped} 个模板`);
            if (failed) parts.push(`跳过 ${failed} 个无效文件`);
            Utils.toast(parts.join("，"), "success");
          },

          load: async function (id) {
            if (App.io.isProjectLoading() || App.io.isOutputBusy()) {
              App.io._notifyBusyOutput();
              return false;
            }
            App.formatPainter.exit();
            const localTemplate = this.localData.find((template) => template.id === id);
            if (localTemplate) {
              App.ui.showLoading("加载本地模板...");
              try {
                await App.dataSource.close();
                App.io.loadProjectData(localTemplate.project);
              } catch (error) {
                console.error(error);
                App.ui.hideLoading();
                Utils.toast("加载本地模板失败", "error");
              }
              return;
            }
            if (id === "blank_a4" || !this.data.find((i) => i.id === id)?.url) {
              App.dataSource.close();
              App.ui.showLoading("创建中...");
              setTimeout(() => {
                App.draft.suspend();
                App.paper.changeType("blank", true);
                const defaults = {
                  paperSize: "A4",
                  paperOrientation: false,
                  marginTop: 25,
                  marginBottom: 25,
                  marginLeft: 20,
                  marginRight: 20,
                  paperBgColor: "#ffffff",
                };
                Object.entries(defaults).forEach(([k, v]) => {
                  const el = document.getElementById(k);
                  if (el) el.type === "checkbox" ? (el.checked = v) : (el.value = v);
                });
                App.paper.updateSize();
                App.canvas.clear();
                App.paper.drawPaper();
                App.ui.hideModal("welcomeModal");
                App.ui.updateLayerList();
                App.history.reset();
                App.draft.resume();
                App.ui.hideLoading();
              }, 200);
              return;
            }

            const t = this.data.find((i) => i.id === id);
            if (t?.url) {
              App.ui.showLoading("下载模板...");
              try {
                await App.dataSource.close();
                App.io.loadProjectData(await (await fetch(t.url)).json());
              } catch {
                Utils.toast("加载失败", "error");
                App.ui.hideLoading();
              }
            }
          },
        },

        ruler: {
          h: null,
          v: null,
          ctxH: null,
          ctxV: null,
          isEnabled: true,

          init: function () {
            this.h = document.getElementById("ruler-h");
            this.v = document.getElementById("ruler-v");
            if (!this.h || !this.v) return;
            this.ctxH = this.h.getContext("2d");
            this.ctxV = this.v.getContext("2d");
            this.draw();
          },

          draw: function (mouseX, mouseY) {
            if (!this.isEnabled || !this.h || !this.v) return;
            const dpr = window.devicePixelRatio || 1,
              thick = 20,
              zoom = App.state.zoom;
            const main = document.querySelector("main"),
              wrapper = document.getElementById("canvasWrapper");
            const w = main.clientWidth - thick,
              h = main.clientHeight - thick;
            [this.h, this.v].forEach((c, i) => {
              const size = i ? [thick, h] : [w, thick];
              if (c.width !== size[0] * dpr || c.height !== size[1] * dpr) {
                c.width = size[0] * dpr;
                c.height = size[1] * dpr;
                c.style.width = size[0] + "px";
                c.style.height = size[1] + "px";
              }
            });
            const mBox = main.getBoundingClientRect(),
              wBox = wrapper.getBoundingClientRect();
            const start = [wBox.left - mBox.left - thick, wBox.top - mBox.top - thick - 25]; 
            const pxPerMm = CONFIG.MM_TO_PX * zoom;
            const step = pxPerMm < 0.5 ? 50 : pxPerMm < 2 ? 10 : pxPerMm < 4 ? 5 : 1;
            const showMid = step * 5 * pxPerMm > 45;
            const drawAxis = (ctx, isVert, len, offset) => {
              ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
              ctx.fillStyle = "#fff";
              ctx.fillRect(0, 0, isVert ? thick : len, isVert ? len : thick);
              ctx.beginPath();
              ctx.strokeStyle = "#e2e8f0";
              ctx.lineWidth = 1;
              isVert ? (ctx.moveTo(19.5, 0), ctx.lineTo(19.5, len)) : (ctx.moveTo(0, 19.5), ctx.lineTo(len, 19.5));
              ctx.stroke();
              ctx.fillStyle = ctx.strokeStyle = "#a5a5a5";
              ctx.font = "10px sans-serif";
              ctx.beginPath();
              const min = Math.floor(-offset / pxPerMm),
                max = Math.ceil((len - offset) / pxPerMm);
              for (let mm = Math.floor(min / step) * step; mm <= max; mm += step) {
                const pos = offset + mm * pxPerMm;
                const isMajor = mm % (step * 10) === 0,
                  isMid = mm % (step * 5) === 0;
                const tickLen = isMajor ? 10 : isMid ? 6 : 4;
                if (isVert) {
                  ctx.moveTo(thick, pos);
                  ctx.lineTo(thick - tickLen, pos);
                } else {
                  ctx.moveTo(pos, thick);
                  ctx.lineTo(pos, thick - tickLen);
                }

                if (isMajor || (isMid && showMid)) {
                  if (isVert) {
                    ctx.save();
                    ctx.translate(10, pos + 2);
                    ctx.rotate(-1.57);
                    ctx.fillText(mm, 2, 0);
                    ctx.restore();
                  } else ctx.fillText(mm, pos + 2, 10);
                }
              }
              ctx.stroke();
            };
            drawAxis(this.ctxH, false, w, start[0]);
            drawAxis(this.ctxV, true, h, start[1]);
            if (mouseX != null) {
              const drawC = (ctx, isV, pos, max) => {
                if (pos < 0 || pos > max) return;
                ctx.strokeStyle = "#e11d48";
                ctx.beginPath();
                isV ? (ctx.moveTo(0, pos), ctx.lineTo(thick, pos)) : (ctx.moveTo(pos, 0), ctx.lineTo(pos, thick));
                ctx.stroke();
              };
              drawC(this.ctxH, false, mouseX - mBox.left - thick, w);
              drawC(this.ctxV, true, mouseY - mBox.top - thick, h);
            }
          },
        },
      };
      const FontPicker = {
        _instances: new Map(),
        _seq: 0,

        create(container, selectEl, onChange) {
          const getOptions = () => {
            const opts = [];
            for (const o of selectEl.options) {
              opts.push({ value: o.value, label: o.text, isSep: o.value === '---sep---' });
            }
            return opts;
          };
          const uid = `font-picker-${++FontPicker._seq}`;
          const listId = `${uid}-list`;
          const trigger = document.createElement('button');
          trigger.type = 'button';
          trigger.className = 'font-select-trigger';
          trigger.setAttribute('aria-haspopup', 'listbox');
          trigger.setAttribute('aria-expanded', 'false');
          trigger.setAttribute('aria-controls', listId);
          trigger.innerHTML = `<span class="font-select-trigger-label">加载中...</span><i class="ph ph-caret-down font-select-trigger-icon" aria-hidden="true"></i>`;
          const dropdown = document.createElement('div');
          dropdown.id = uid;
          dropdown.className = 'font-select-dropdown';
          dropdown.innerHTML = `
            <div class="font-select-search-box">
              <input type="text" class="font-select-search-input" placeholder="搜索字体…" aria-label="搜索字体" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${listId}" />
            </div>
            <div class="font-select-list" id="${listId}" role="listbox" aria-label="字体列表"></div>
          `;
          container.appendChild(trigger);
          document.body.appendChild(dropdown);
          const labelEl = trigger.querySelector('.font-select-trigger-label');
          const searchInput = dropdown.querySelector('.font-select-search-input');
          const listEl = dropdown.querySelector('.font-select-list');
          let isOpen = false;
          let currentValue = selectEl.value || selectEl.options[0]?.value || '';
          let activeIndex = -1;
          const options = () => Array.from(listEl.querySelectorAll('[role="option"]'));
          const clearActive = () => {
            activeIndex = -1;
            searchInput.removeAttribute('aria-activedescendant');
            listEl.querySelectorAll('.font-select-option.active').forEach((el) => el.classList.remove('active'));
          };
          const setActive = (index) => {
            const items = options();
            if (!items.length) return;
            activeIndex = (index + items.length) % items.length;
            items.forEach((el, i) => el.classList.toggle('active', i === activeIndex));
            const active = items[activeIndex];
            searchInput.setAttribute('aria-activedescendant', active.id);
            active.scrollIntoView({ block: 'nearest' });
          };
          const moveActive = (delta) => {
            const items = options();
            if (!items.length) return;
            if (activeIndex < 0) setActive(delta > 0 ? 0 : items.length - 1);
            else setActive(activeIndex + delta);
          };
          const pickActive = () => {
            const active = options()[activeIndex];
            if (!active) return;
            setValue(active.dataset.value, null, true);
            close({ restoreFocus: true });
          };
          const renderList = (filter = '') => {
            const opts = getOptions();
            const q = filter.trim().toLowerCase();
            listEl.innerHTML = '';
            clearActive();
            let anyVisible = false;
            for (const opt of opts) {
              if (opt.isSep) {
                if (!q) {
                  const sep = document.createElement('div');
                  sep.className = 'font-select-option separator';
                  sep.setAttribute('role', 'presentation');
                  sep.textContent = opt.label;
                  listEl.appendChild(sep);
                }
                continue;
              }
              if (q && !opt.label.toLowerCase().includes(q) && !opt.value.toLowerCase().includes(q)) continue;
              anyVisible = true;
              const item = document.createElement('div');
              item.className = 'font-select-option' + (opt.value === currentValue ? ' selected' : '');
              item.textContent = opt.label;
              item.dataset.value = opt.value;
              item.id = `${listId}-opt-${options().length}`;
              item.setAttribute('role', 'option');
              item.setAttribute('aria-selected', opt.value === currentValue ? 'true' : 'false');
              const previewFamily = opt.value.replace(/^'|'$/g, '');
              item.style.fontFamily = `"${previewFamily}", sans-serif`;
              item.addEventListener('mousedown', (e) => {
                e.preventDefault();
                setValue(opt.value, opt.label, true);
                close();
              });
              listEl.appendChild(item);
            }

            if (!anyVisible) {
              const empty = document.createElement('div');
              empty.className = 'font-select-empty';
              empty.setAttribute('role', 'presentation');
              empty.textContent = '没有匹配的字体';
              listEl.appendChild(empty);
            }
          };
          const syncLabel = () => {
            const opts = getOptions();
            const found = opts.find(o => o.value === currentValue);
            labelEl.textContent = found ? found.label : currentValue;
          };
          const setValue = (val, _label, fireChange) => {
            currentValue = val;
            selectEl.value = val;
            syncLabel();
            listEl.querySelectorAll('[role="option"]').forEach((el) => {
              el.setAttribute('aria-selected', el.dataset.value === val ? 'true' : 'false');
            });
            if (fireChange) {
              selectEl.dispatchEvent(new Event('change', { bubbles: true }));
              if (onChange) onChange(val);
            }
          };
          const positionDropdown = () => {
            const rect = trigger.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            const dropH = 280;
            dropdown.style.width = Math.max(container.offsetWidth, 200) + 'px';
            if (spaceBelow < dropH && rect.top > dropH) {
              dropdown.style.top = (rect.top - dropH + window.scrollY) + 'px';
            } else {
              dropdown.style.top = (rect.bottom + window.scrollY + 2) + 'px';
            }
            dropdown.style.left = rect.left + window.scrollX + 'px';
          };
          const open = () => {
            if (isOpen) return;
            App.loadLocalFonts().then(() => renderList(searchInput.value));
            isOpen = true;
            trigger.classList.add('open');
            trigger.setAttribute('aria-expanded', 'true');
            searchInput.setAttribute('aria-expanded', 'true');
            dropdown.classList.add('open');
            positionDropdown();
            searchInput.value = '';
            renderList('');
            requestAnimationFrame(() => {
              const sel = listEl.querySelector('.selected');
              if (sel) sel.scrollIntoView({ block: 'nearest' });
              searchInput.focus();
            });
          };
          const close = ({ restoreFocus = false } = {}) => {
            if (!isOpen) return;
            isOpen = false;
            clearActive();
            trigger.classList.remove('open');
            trigger.setAttribute('aria-expanded', 'false');
            searchInput.setAttribute('aria-expanded', 'false');
            dropdown.classList.remove('open');
            if (restoreFocus) trigger.focus();
          };
          trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            isOpen ? close() : open();
          });
          trigger.addEventListener('keydown', (e) => {
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            e.preventDefault();
            if (!isOpen) open();
          });
          searchInput.addEventListener('input', () => renderList(searchInput.value));
          searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              close({ restoreFocus: true });
              return;
            }
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              moveActive(1);
              return;
            }
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              moveActive(-1);
              return;
            }
            if (e.key === 'Home') {
              e.preventDefault();
              setActive(0);
              return;
            }
            if (e.key === 'End') {
              e.preventDefault();
              setActive(options().length - 1);
              return;
            }
            if (e.key === 'Enter') {
              if (activeIndex < 0) return;
              e.preventDefault();
              pickActive();
            }
          });
          // Tab 移出后收起；回到触发按钮或组件内部不收起
          dropdown.addEventListener('focusout', (e) => {
            if (!isOpen) return;
            const next = e.relatedTarget;
            if (next && (dropdown.contains(next) || container.contains(next))) return;
            close();
          });
          document.addEventListener('click', (e) => {
            if (!container.contains(e.target) && !dropdown.contains(e.target)) close();
          }, true);
          // 滚动/resize 时重新定位
          window.addEventListener('scroll', () => { if (isOpen) positionDropdown(); }, true);
          window.addEventListener('resize', () => { if (isOpen) positionDropdown(); });
          syncLabel();
          renderList('');
          const instance = { setValue, renderList, syncLabel, close, selectEl };
          FontPicker._instances.set(selectEl, instance);
          return instance;
        },

        setValue(selectEl, value) {
          const inst = FontPicker._instances.get(selectEl);
          if (inst) {
            inst.setValue(value, null, false);
          } else {
            selectEl.value = value;
          }
        },

        refresh(selectEl) {
          const inst = FontPicker._instances.get(selectEl);
          if (inst) {
            inst.syncLabel();
          }
        },
      };
      window.onload = function () {
        App.init();
        App.ui.showModal("welcomeModal");
        App.draft.ready = true;
        App.draft.checkDraft();
        App.recent.init();
        App.printHistory.init();
        const propFontSelect = document.getElementById('propFont');
        const propFontContainer = document.getElementById('propFontPicker');
        if (propFontSelect && propFontContainer) {
          FontPicker.create(propFontContainer, propFontSelect, (val) => {
            App.ui.setProp('fontFamily', val);
          });
        }

        const floatFontSelect = document.getElementById('floatFontFamily');
        const floatFontContainer = document.getElementById('floatFontFamilyPicker');
        if (floatFontSelect && floatFontContainer) {
          FontPicker.create(floatFontContainer, floatFontSelect, null);
        }
      };
