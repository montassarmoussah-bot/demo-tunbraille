"""SignoBoard · pilote minimal du simulateur ngspice livré avec KiCad (bibliothèque partagée, aucun programme à installer).
by TunBraille · Project STEM4ALL"""
import ctypes as C, os

KICAD = os.environ.get('KICAD_DIR', r'C:\Program Files\KiCad\10.0')


class _Vec(C.Structure):
    _fields_ = [('name', C.c_char_p), ('type', C.c_int), ('flags', C.c_short), ('real', C.POINTER(C.c_double)), ('cplx', C.c_void_p), ('length', C.c_int)]


class Ngspice:
    def __init__(self):
        d = os.path.join(KICAD, 'bin'); os.add_dll_directory(d)
        self.lib = C.CDLL(os.path.join(d, 'ngspice.dll')); self.log = []
        T = C.CFUNCTYPE
        self._cb = [T(C.c_int, C.c_char_p, C.c_int, C.c_void_p)(self._txt), T(C.c_int, C.c_char_p, C.c_int, C.c_void_p)(lambda *a: 0),
                    T(C.c_int, C.c_int, C.c_bool, C.c_bool, C.c_int, C.c_void_p)(lambda *a: 0)]
        self.lib.ngSpice_Init(self._cb[0], self._cb[1], self._cb[2], None, None, None, None)
        self.lib.ngGet_Vec_Info.restype = C.POINTER(_Vec); self.lib.ngSpice_AllVecs.restype = C.POINTER(C.c_char_p); self.lib.ngSpice_CurPlot.restype = C.c_char_p

    def _txt(self, s, *_):
        self.log.append(s.decode('utf-8', 'replace')); return 0

    def cmd(self, c):
        return self.lib.ngSpice_Command(c.encode())

    def run(self, lines, analyse):
        """netlist + commande d'analyse → {nom du nœud ou de la source: liste de valeurs} ; None si la simulation ne converge pas"""
        self.log = []; txt = ['* SignoBoard'] + list(lines) + ['.end']
        arr = (C.c_char_p * (len(txt) + 1))(*[t.encode('ascii', 'replace') for t in txt], None)
        if self.lib.ngSpice_Circ(arr):
            return None
        bad = self.cmd(analyse); plot = self.lib.ngSpice_CurPlot(); out = {}
        if not bad and plot and not plot.startswith(b'const'):
            vs = self.lib.ngSpice_AllVecs(plot); i = 0
            while vs[i]:
                v = self.lib.ngGet_Vec_Info(plot + b'.' + vs[i]).contents
                if v.real and v.length:
                    out[vs[i].decode().lower()] = v.real[:v.length]
                i += 1
        self.cmd('destroy all'); self.cmd('remcirc')
        return out or None


if __name__ == '__main__':
    n = Ngspice(); r = n.run(['V1 a 0 5', 'R1 a b 330', 'D1 b 0 LR', '.model LR D(IS=1e-18 N=2 RS=5)'], 'op'); print(r); print(n.log[-5:])
