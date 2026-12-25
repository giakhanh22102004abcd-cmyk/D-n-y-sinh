"""Dữ liệu toán học giả lập. Không dùng hệ số ở đây để cài máy."""
import csv
import json
import tempfile
import unittest
from datetime import date
from pathlib import Path
import r7


def fake():
    # Bảng giả chỉ tồn tại trong RAM kiểm thử. Một ADC giả = 0,01 N giả.
    def part(names, label, limit):
        return dict(da_kiem_dinh=True, ma_lap="TEST", ho_so="TEST giả lập", hz=4000,
                    ngay=date.today().isoformat(), han_den=date.today().isoformat(),
                    loai=label, kenh={n:dict(bien_adc=[-limit, limit], zero=1000, nghi=10, cuc=1)
                                     for n in names})
    loc = part(r7.TOUCH, "vung_cham", 6490000)
    loc["moc"] = "giua"
    for c in loc["kenh"].values():
        c.update(nguong=250, so_mau=4)
    force = part(r7.FORCE, "luc_dong", 7549747)
    force.update(xac_nhan_toan_cum=True, dinh_N=[10,120], phat_hien_N=2,
                 rong_nua_dinh_ms=[2,50], sai_so_lon_nhat_da_thu_N=1.2)
    for c in force["kenh"].values():
        c["delta_N"] = [[0,0], [1000,10], [2000,20]]
    return dict(vi_tri=loc, luc=force)


def data():
    return [[250*i] + [1000+max(0, 1000-10*abs(i-k)) for k in (580,580,600,600,620,620)] +
            [1000+(i%2), 1000+max(0, 1500-10*abs(i-600)), 1000-(i%2), 0] for i in range(r7.LEN)]


def write(file, rows):
    with open(file, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(r7.HEAD)
        writer.writerows(rows)


class Tests(unittest.TestCase):
    def setUp(self):
        self.rows = data()
        self.cfg = fake()

    def result(self, serial="TEST"):
        with tempfile.TemporaryDirectory() as folder:
            file = Path(folder) / "sim.csv"
            write(file, self.rows)
            return r7.analyse(file, self.cfg, serial)

    def noN(self):
        self.assertIsNone(self.result()["dinh_N"])

    def test_locked(self):
        self.cfg = json.loads((r7.ROOT / "khoa.json").read_text(encoding='utf-8'))
        self.noN()
        self.assertIsNone(self.result()["vung"])

    def test_synchronous(self):
        res = self.result()
        self.assertEqual(res['dinh_N'], 52)  # max(sum) ≠ sum(max) = 60
        self.assertEqual(res['thoi_diem_us'], 150000)
        self.assertTrue(res['trung_moc'])

    def test_wrong_target(self):
        self.cfg['vi_tri']['moc'] = 'tren'
        self.assertFalse(self.result()['trung_moc'])
        self.assertEqual(self.result()['vung'], 'Giữa')
        self.assertEqual(self.result()['dinh_N'], 52)

    def test_missing_target(self):
        self.cfg['vi_tri']['moc'] = None
        self.assertIsNone(self.result()['trung_moc'])

    def test_without_force_report(self):
        self.cfg['luc']['xac_nhan_toan_cum'] = False
        self.noN()
        self.assertEqual(self.result()['vung'], 'Giữa')

    def test_mixed(self):
        for i in range(586,611):
            self.rows[i][7] = 1500
        self.noN()
        self.assertIsNone(self.result()['vung'])

    def test_no_contact(self):
        for row in self.rows:
            row[8] = 1000
        self.noN()

    def test_out_of_sync(self):
        for i in range(580,780):
            self.rows[i][8] = 1000
        self.noN()

    def test_identity(self):
        self.assertIsNone(self.result('OTHER')['dinh_N'])

    def test_gap(self):
        self.rows[500][0] += 250
        self.noN()

    def test_preload(self):
        for row in self.rows:
            row[1] += 200
        self.noN()

    def test_end(self):
        self.rows[-1][2] += 100
        self.noN()

    def test_clip(self):
        self.rows[600][8] = 6490000
        self.noN()

    def test_saturation(self):
        self.cfg['luc']['kenh']['TL']['delta_N'][-1][0] = 8100000
        self.rows[580][1] = 7549747
        self.noN()

    def test_over(self):
        self.rows[580][1] += 1050
        self.noN()

    def test_status(self):
        self.rows[590][-1] = 1
        self.noN()

    def test_missing_channel(self):
        del self.cfg['luc']['kenh']['TR']
        self.noN()

    def test_mixed_curves(self):
        self.cfg['luc']['kenh']['ML']['delta_N'][-1][-1] = 9
        self.noN()

    def test_double(self):
        self.rows[317][4] = 1500
        self.noN()

    def test_expired(self):
        self.cfg['luc']['han_den'] = "2000-01-01"
        self.noN()

    def test_impulse_out_of_band(self):
        self.cfg['luc']['rong_nua_dinh_ms'] = [5,7]
        self.noN()

    def test_not_dynamic(self):
        self.cfg['luc']['loai'] = "luc_tinh"
        self.noN()

    def test_negative(self):
        self.rows[550][2] = 800
        self.noN()

    def test_truncated(self):
        self.rows.pop()
        self.noN()

    def test_flat_force_channel(self):
        for row in self.rows:
            row[2] = 1000
        self.noN()

    def test_flat_fsr_channel(self):
        for row in self.rows:
            row[9] = 1000
        self.noN()
        self.assertIsNone(self.result()['vung'])

    def test_wrong_hz(self):
        self.cfg['luc']['hz'] = 2000
        self.noN()


if __name__ == "__main__":
    unittest.main()
