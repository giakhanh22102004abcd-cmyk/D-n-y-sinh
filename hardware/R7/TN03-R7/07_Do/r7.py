"""TN03 R7 • phân tích ngoại tuyến 1 lần tác động lên nộm. Python >= 3.9."""
from argparse import ArgumentParser
from datetime import date
from pathlib import Path
import csv
import json
import math
from statistics import median

FORCE = ('TL', 'TR', 'ML', 'MR', 'BL', 'BR')
TOUCH = ('FT', 'FM', 'FB')
ROW = ('tren', 'giua', 'duoi')
LABEL = ('Trên', 'Giữa', 'Dưới')
HEAD = ('us',) + FORCE + TOUCH + ('status',)
HZ, LEN, QUIET = 4000, 1200, 200
LO, HI = -(2**23), 2**23 - 1
ROOT = Path(__file__).resolve().parent


class Invalid(ValueError):
    pass


def check(ok, msg):
    if not ok:
        raise Invalid(msg)


def number(x):
    check(type(x) in (int, float) and math.isfinite(x), "Thiếu tham số số hữu hạn")
    return x


def interval(pair):
    a, b = map(number, pair)
    check(a < b, "Khoảng hiệu chuẩn không hợp lệ")
    return a, b


def read(path):
    with open(path, encoding="utf-8-sig", newline='') as f:
        it = csv.reader(f, strict=True)
        check(tuple(next(it, ())) == HEAD, "Sai tiêu đề CSV")
        data = []
        for i, line in enumerate(it):
            check(i < LEN and len(line) == len(HEAD), f"Sai độ dài ở mẫu {i}")
            row = [int(x) for x in line]
            check(row[0] >= 0 and (not i or row[0]-data[-1][0] == 250),
                  f"Sai nhịp lấy mẫu tại {i}")
            check(row[-1] == 0, f"Cờ lỗi tại {i}, status = {row[-1]}")
            check(all(LO <= x <= HI for x in row[1:-1]), f"Ngoài ADC 24 bit ở mẫu {i}")
            data.append(row)
        check(len(data) == LEN, f"Cần {LEN} mẫu")
    return dict(zip(HEAD, zip(*data)))


def channels(d, cfg, names, serial, usage):
    check(cfg.get("loai") == usage and cfg.get("da_kiem_dinh") is True,
          "Chưa xác nhận " + ("vùng chạm" if usage == "vung_cham" else "hiệu chuẩn động"))
    check(bool(serial.strip()) and cfg.get("ma_lap") == serial,
          "Thiếu hoặc sai mã tổ hợp lắp")
    check(cfg.get('hz') == HZ and isinstance(cfg.get("ho_so"), str) and cfg["ho_so"].strip(), "Thiếu hồ sơ hoặc sai tần số")
    check(date.fromisoformat(cfg['ngay']) <= date.today() <= date.fromisoformat(cfg['han_den']),
          "Hồ sơ ngoài thời hạn")
    for name in names:
        c = cfg['kenh'][name]
        lo, hi = interval(c['bien_adc'])
        ref, idle = number(c['zero']), number(c['nghi'])
        s = number(c['cuc'])
        limit = 7549747 if name in FORCE else 6490000
        check(-limit <= lo < ref-idle < ref+idle < hi <= limit and s in (-1, 1),
              "Thông số sai ở " + name)
        x = d[name]
        check(lo < min(x) and max(x) < hi, "Chạm biên đo " + name)
        check(min(x) != max(x), 'Kênh đứng yên, kiểm tra dây ' + name)
        rest = x[:QUIET]+x[-QUIET:]
        check(max(abs(v-ref) for v in rest) <= idle, "Tì sẵn, trôi hoặc chạm biên thời gian " + name)
        base = median(x[:QUIET])
        check(max(abs(v-base) for v in rest) <= idle, "Nền không ổn định " + name)
        delta = [(v-base)*s for v in x]
        check(min(delta) >= -idle, "Ngược cực hoặc tín hiệu bất thường " + name)
        yield name, c, [max(0, v) for v in delta]


def runs(mask):
    start = None
    for i, active in enumerate(mask + [False]):
        if active and start is None:
            start = i
        elif not active and start is not None:
            yield start, i
            start = None


def contact(d, cfg, serial):
    hits = []
    for name, c, x in channels(d, cfg, TOUCH, serial, 'vung_cham'):
        threshold = number(c['nguong'])
        hold = c['so_mau']
        check(c['nghi'] < threshold < 2*6490000 and type(hold) is int and 2 <= hold < LEN-2*QUIET,
              "Sai ngưỡng vùng " + name)
        spans = list(runs([v >= threshold for v in x]))
        if not spans:
            continue
        check(len(spans) == 1, "Nhiều đợt chạm " + name)
        a, b = spans[0]
        check(b-a >= hold, "Chạm quá ngắn hoặc nhiễu " + name)
        hits.append((TOUCH.index(name), a, b))
    check(hits, "Chưa có vùng vượt ngưỡng")
    check(len(hits) == 1, "Nhiều vùng cùng báo trong một cửa sổ")
    return hits[0]


def convert(x, c, name):
    points = [(number(a), number(b)) for a, b in c['delta_N']]
    check(len(points) >= 3 and points[0] == (0, 0) and
          all(a < b and f < g for (a,f), (b,g) in zip(points, points[1:])),
          "Cần đường chuẩn động đơn điệu của " + name)
    check(points[-1][0] <= 2*7549747, 'Bảng chuẩn vượt thang ADC ' + name)
    check(max(x) <= points[-1][0], "Vượt chuẩn kênh " + name)
    def f(v):
        for (a, y), (b, z) in zip(points, points[1:]):
            if v <= b:
                return y + (v-a)/(b-a)*(z-y)
        raise Invalid("Ngoài bảng tra " + name)
    return [f(v) for v in x]


def peak(d, cfg, serial, hit):
    check(cfg.get('xac_nhan_toan_cum') is True, "Chưa đối chứng động toàn cụm")
    check(hit is not None, "Chưa có đúng một vùng hợp lệ")
    _, a, b = hit
    curves = [convert(x, c, name) for name, c, x in channels(d, cfg, FORCE, serial, 'luc_dong')]
    # Cộng sáu kênh ở từng thời điểm trước khi lấy cực đại.
    total = [sum(frame) for frame in zip(*curves)]
    v = max(total)
    check(math.isfinite(v), 'Tín hiệu không hữu hạn')
    low, high = interval(cfg["dinh_N"])
    gate = number(cfg["phat_hien_N"])
    check(0 < gate < low/2 and low <= v <= high, "Đỉnh ngoài dải đã đối chứng hoặc sai ngưỡng")
    check(max(total[:QUIET]+total[-QUIET:]) < gate, "Nền tổng lực quá cao")
    spans = list(runs([f >= gate for f in total]))
    check(len(spans) == 1, "Xung rời rạc hoặc nhiều cú")
    halves = list(runs([f >= v/2 for f in total]))
    check(len(halves) == 1, "Xung nhiều đỉnh")
    u, w = halves[0]
    width = (w-u)*1000/HZ
    lower, upper = interval(cfg['rong_nua_dinh_ms'])
    check(lower > 0 and lower <= width <= upper and w-u >= 4, "Độ rộng xung chưa được kiểm chứng")
    k = total.index(v)
    check(a <= k < b, "Đỉnh lệch thời gian tiếp xúc")
    # Tấm chung phân bố phản lực. Vùng chạm chỉ lấy từ ba FSR.
    err = number(cfg['sai_so_lon_nhat_da_thu_N'])
    check(err > 0, "Thiếu sai số thử độc lập")
    return dict(dinh_N=round(v, 2), thoi_diem_us=d["us"][k], rong_nua_dinh_ms=width,
                sai_so_lon_nhat_da_thu_N=err, ho_so_luc=cfg['ho_so'],
                luc="Ước tính đỉnh lực pháp tuyến qua cụm đo trên nộm")


ERRORS = (OSError, ValueError, OverflowError, KeyError, TypeError, AttributeError, csv.Error)


def analyse(path, config, serial=""):
    out = dict(dinh_N=None, vung=None, trung_moc=None, luc="Khóa", tiep_xuc="Chưa xác định")
    try:
        d = read(path)
        out["bien_do_ma_adc"] = {n:max(d[n])-min(d[n]) for n in FORCE+TOUCH}
        check(isinstance(config, dict), "Thiếu hồ sơ")
    except ERRORS as ex:
        out['loi'] = str(ex)
        return out
    hit = None
    try:
        hit = contact(d, config.get('vi_tri', {}), serial)
        i = hit[0]
        out.update(vung=LABEL[i], tiep_xuc="Một hàng cảm biến", ho_so_vung=config['vi_tri']['ho_so'])
        target = config['vi_tri'].get("moc")
        if target in ROW:
            out.update(moc=LABEL[ROW.index(target)], trung_moc=(ROW[i] == target))
    except ERRORS as ex:
        out['tiep_xuc'] = "Chưa xác định. " + str(ex)
    try:
        out.update(peak(d, config.get('luc', {}), serial, hit))
    except ERRORS as ex:
        out["luc"] = "Khóa. " + str(ex)
    return out


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("csv")
    parser.add_argument("--config", default=ROOT/'khoa.json')
    parser.add_argument("--ma-lap", default="")
    args = parser.parse_args()
    try:
        cfg = json.loads(Path(args.config).read_text(encoding="utf-8-sig"))
        result = analyse(args.csv, cfg, args.ma_lap)
    except ERRORS as ex:
        result = dict(dinh_N=None, vung=None, trung_moc=None, loi=str(ex))
    print(json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False))
