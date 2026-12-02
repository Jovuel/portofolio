import os
from PIL import Image, ImageDraw, ImageFont
from pygments import lex
from pygments.lexers import DartLexer, YamlLexer
from pygments.styles import get_style_by_name

OUT_DIR = r"images\aplikasiMobile\pekan9"
os.makedirs(OUT_DIR, exist_ok=True)

FONT_PATH = r"C:\Windows\Fonts\consola.ttf"
FONT_BOLD_PATH = r"C:\Windows\Fonts\consolab.ttf"
FONT_SIZE = 19
LINE_HEIGHT = 27
PADDING = 36
CARD_RADIUS = 14
OUTER_PADDING = 32

BG_GRAD_TOP = (130, 155, 175)
BG_GRAD_BOT = (95, 118, 138)
CARD_BG = (28, 30, 36)
CARD_BORDER = (50, 54, 64)
DOT_RED = (255, 95, 86)
DOT_YELLOW = (255, 189, 46)
DOT_GREEN = (39, 201, 63)

style = get_style_by_name("one-dark")
font = ImageFont.truetype(FONT_PATH, FONT_SIZE)
font_bold = ImageFont.truetype(FONT_BOLD_PATH, FONT_SIZE)

def hex_to_rgb(hex_str):
    hex_str = hex_str.lstrip("#")
    if len(hex_str) == 3:
        hex_str = "".join([c*2 for c in hex_str])
    return tuple(int(hex_str[i:i+2], 16) for i in (0, 2, 4))

def get_token_style(tok_type):
    t = tok_type
    while t:
        try:
            return style.style_for_token(t)
        except Exception:
            t = t.parent
    return {"color": "ABB2BF", "bold": False}

def render_carbon(code: str, lexer, out_filename: str):
    tokens = list(lex(code, lexer))
    lines = code.split("\n")
    max_line_width = 0
    for line in lines:
        bbox = font.getbbox(line)
        w = bbox[2] - bbox[0]
        if w > max_line_width:
            max_line_width = w
            
    content_width = max(max_line_width, 420)
    card_width = content_width + PADDING * 2
    card_height = len(lines) * LINE_HEIGHT + 65 + PADDING
    
    total_width = card_width + OUTER_PADDING * 2
    total_height = card_height + OUTER_PADDING * 2
    
    img = Image.new("RGBA", (total_width, total_height))
    draw = ImageDraw.Draw(img)
    
    for y in range(total_height):
        ratio = y / max(total_height - 1, 1)
        r = int(BG_GRAD_TOP[0] * (1 - ratio) + BG_GRAD_BOT[0] * ratio)
        g = int(BG_GRAD_TOP[1] * (1 - ratio) + BG_GRAD_BOT[1] * ratio)
        b = int(BG_GRAD_TOP[2] * (1 - ratio) + BG_GRAD_BOT[2] * ratio)
        draw.line([(0, y), (total_width, y)], fill=(r, g, b, 255))
        
    card_x0 = OUTER_PADDING
    card_y0 = OUTER_PADDING
    card_x1 = card_x0 + card_width
    card_y1 = card_y0 + card_height
    
    draw.rounded_rectangle(
        [card_x0 + 3, card_y0 + 6, card_x1 + 3, card_y1 + 6],
        radius=CARD_RADIUS,
        fill=(0, 0, 0, 70)
    )
    draw.rounded_rectangle(
        [card_x0, card_y0, card_x1, card_y1],
        radius=CARD_RADIUS,
        fill=CARD_BG,
        outline=CARD_BORDER,
        width=1
    )
    
    dot_y = card_y0 + 22
    dot_r = 5
    for dot_x, dot_col in [(card_x0 + 24, DOT_RED), (card_x0 + 42, DOT_YELLOW), (card_x0 + 60, DOT_GREEN)]:
        draw.ellipse([dot_x - dot_r, dot_y - dot_r, dot_x + dot_r, dot_y + dot_r], fill=dot_col)
        
    cur_x = card_x0 + PADDING
    cur_y = card_y0 + 55
    
    for ttype, value in tokens:
        style_info = get_token_style(ttype)
        color = hex_to_rgb(style_info["color"]) if style_info["color"] else (171, 178, 191)
        is_bold = style_info.get("bold", False)
        f = font_bold if is_bold else font
        
        parts = value.split("\n")
        for i, part in enumerate(parts):
            if i > 0:
                cur_x = card_x0 + PADDING
                cur_y += LINE_HEIGHT
            if part:
                draw.text((cur_x, cur_y), part, font=f, fill=color)
                bbox = f.getbbox(part)
                w = bbox[2] - bbox[0]
                cur_x += w
                
    out_path = os.path.join(OUT_DIR, out_filename)
    img.save(out_path, "PNG")
    print(f"Generated {out_path} ({total_width}x{total_height})")

SNIPPETS = [
    (
        "code-a2-settings-provider.png",
        DartLexer(),
        """// lib/providers/settings_provider.dart
import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

class SettingsProvider extends ChangeNotifier {
  SettingsProvider({SharedPreferencesAsync? prefs})
      : _prefs = prefs ?? SharedPreferencesAsync();

  static const keyGrid = 'is_grid';
  static const keyDark = 'is_dark';

  final SharedPreferencesAsync _prefs;
  bool _isGrid = false;
  bool _isDark = false;

  bool get isGrid => _isGrid;
  bool get isDark => _isDark;
  ThemeMode get themeMode => _isDark ? ThemeMode.dark : ThemeMode.light;

  Future<void> load() async {
    _isGrid = await _prefs.getBool(keyGrid) ?? false;
    _isDark = await _prefs.getBool(keyDark) ?? false;
    notifyListeners();
  }

  Future<void> setGrid(bool value) async {
    _isGrid = value;
    notifyListeners();
    await _prefs.setBool(keyGrid, value);
  }

  Future<void> setDark(bool value) async {
    _isDark = value;
    notifyListeners();
    await _prefs.setBool(keyDark, value);
  }
}"""
    ),
    (
        "code-a3-main.png",
        DartLexer(),
        """// lib/main.dart
Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  final settings = SettingsProvider();
  final favorites = FavoriteProvider(FavoriteDatabase());
  await Future.wait([settings.load(), favorites.load()]);

  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider.value(value: settings),
        ChangeNotifierProvider.value(value: favorites),
        Provider(
          create: (context) => RecipeService(),
          dispose: (context, service) => service.close(),
        ),
      ],
      child: const ResepKuApp(),
    ),
  );
}"""
    ),
    (
        "code-a4-home-grid.png",
        DartLexer(),
        """// lib/pages/home_page.dart
@override
Widget build(BuildContext context) {
  final settings = context.watch<SettingsProvider>();
  final isGrid = settings.isGrid;

  return Scaffold(
    appBar: AppBar(
      title: Row(
        children: [
          Image.asset('assets/images/logo.png', height: 32),
          const SizedBox(width: 8),
          const Flexible(
            child: Text('ResepKu', overflow: TextOverflow.ellipsis),
          ),
        ],
      ),
      actions: [
        IconButton(
          tooltip: isGrid ? 'Tampilan list' : 'Tampilan grid',
          icon: Icon(isGrid ? Icons.view_list : Icons.grid_view),
          onPressed: () => settings.setGrid(!isGrid),
        ),
      ],
    ),
    // ... child: isGrid ? _buildGrid(recipes) : _buildList(recipes)
  );
}"""
    ),
    (
        "code-a5-settings-page.png",
        DartLexer(),
        """// lib/pages/settings_page.dart
class SettingsPage extends StatelessWidget {
  const SettingsPage({super.key});

  @override
  Widget build(BuildContext context) {
    final settings = context.watch<SettingsProvider>();

    return Scaffold(
      appBar: AppBar(title: const Text('Pengaturan')),
      body: ListView(
        children: [
          SwitchListTile(
            secondary: const Icon(Icons.dark_mode_outlined),
            title: const Text('Mode gelap'),
            value: settings.isDark,
            onChanged: settings.setDark,
          ),
          SwitchListTile(
            secondary: const Icon(Icons.grid_view),
            title: const Text('Tampilan grid'),
            subtitle: const Text('Daftar resep ditampilkan dalam dua kolom'),
            value: settings.isGrid,
            onChanged: settings.setGrid,
          ),
          const Divider(),
          const ListTile(
            leading: Icon(Icons.info_outline),
            title: Text('Pengaturan tersimpan di HP'),
            subtitle: Text('Pilihan tetap ada walaupun aplikasi ditutup.'),
          ),
        ],
      ),
    );
  }
}"""
    ),
    (
        "code-b2-recipe-tojson.png",
        DartLexer(),
        """// lib/models/recipe.dart
Map<String, dynamic> toJson() {
  return {
    'id': id,
    'name': name,
    'cuisine': cuisine,
    'difficulty': difficulty,
    'prepTimeMinutes': prepTimeMinutes,
    'cookTimeMinutes': cookTimeMinutes,
    'servings': servings,
    'caloriesPerServing': caloriesPerServing,
    'rating': rating,
    'image': image,
    'ingredients': ingredients,
    'instructions': instructions,
  };
}"""
    ),
    (
        "code-b3-favorite-model.png",
        DartLexer(),
        """// lib/models/favorite.dart
class Favorite {
  const Favorite({
    required this.recipe,
    required this.savedAt,
    this.note = '',
  });

  final Recipe recipe;
  final DateTime savedAt;
  final String note;

  Favorite copyWith({String? note}) {
    return Favorite(recipe: recipe, savedAt: savedAt, note: note ?? this.note);
  }

  Map<String, Object?> toMap() {
    return {
      'id': recipe.id,
      'name': recipe.name,
      'data': jsonEncode(recipe.toJson()),
      'note': note,
      'saved_at': savedAt.millisecondsSinceEpoch,
    };
  }

  factory Favorite.fromMap(Map<String, Object?> map) {
    final json = jsonDecode(map['data'] as String);
    return Favorite(
      recipe: Recipe.fromJson(json as Map<String, dynamic>),
      note: map['note'] as String? ?? '',
      savedAt: DateTime.fromMillisecondsSinceEpoch(map['saved_at'] as int),
    );
  }
}"""
    ),
    (
        "code-b4-favorite-db.png",
        DartLexer(),
        """// lib/data/favorite_database.dart
abstract interface class FavoriteStore {
  Future<List<Favorite>> getAll();
  Future<void> insert(Favorite favorite);
  Future<void> updateNote(int id, String note);
  Future<void> delete(int id);
}

class FavoriteDatabase implements FavoriteStore {
  static const _table = 'favorites';
  static const _version = 2; // Naik dari 1 ke 2 saat migrasi kolom note

  Future<void> _onCreate(Database db, int version) async {
    await db.execute('''
      CREATE TABLE $_table (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        data TEXT NOT NULL,
        note TEXT NOT NULL DEFAULT '',
        saved_at INTEGER NOT NULL
      )
    ''');
  }

  Future<void> _onUpgrade(Database db, int oldVersion, int newVersion) async {
    if (oldVersion < 2) {
      await db.execute(
        "ALTER TABLE $_table ADD COLUMN note TEXT NOT NULL DEFAULT ''",
      );
    }
  }

  @override
  Future<void> updateNote(int id, String note) async {
    final db = await _database;
    await db.update(_table, {'note': note}, where: 'id = ?', whereArgs: [id]);
  }
}"""
    ),
    (
        "code-b5-favorite-provider.png",
        DartLexer(),
        """// lib/providers/favorite_provider.dart
class FavoriteProvider extends ChangeNotifier {
  FavoriteProvider(this._store);
  final FavoriteStore _store;
  List<Favorite> _items = [];

  UnmodifiableListView<Favorite> get items => UnmodifiableListView(_items);
  int get count => _items.length;
  bool isFavorite(Recipe recipe) => _items.any((f) => f.recipe.id == recipe.id);

  Future<void> load() async {
    _items = await _store.getAll();
    notifyListeners();
  }

  Future<void> toggle(Recipe recipe) async {
    if (isFavorite(recipe)) {
      _items.removeWhere((f) => f.recipe.id == recipe.id);
      notifyListeners();
      await _store.delete(recipe.id);
    } else {
      final favorite = Favorite(recipe: recipe, savedAt: DateTime.now());
      _items.insert(0, favorite);
      notifyListeners();
      await _store.insert(favorite);
    }
  }

  Future<void> updateNote(int id, String note) async {
    final index = _items.indexWhere((f) => f.recipe.id == id);
    if (index < 0) return;
    _items[index] = _items[index].copyWith(note: note);
    notifyListeners();
    await _store.updateNote(id, note);
  }
}"""
    ),
    (
        "code-c4-favorite-page.png",
        DartLexer(),
        """// lib/pages/favorite_page.dart (_editNote & _NoteDialog)
Future<void> _editNote(BuildContext context, Favorite item) async {
  final note = await showDialog<String>(
    context: context,
    builder: (context) => _NoteDialog(initial: item.note),
  );
  if (note == null || !context.mounted) return;
  await context.read<FavoriteProvider>().updateNote(item.recipe.id, note.trim());
}

class _NoteDialog extends StatefulWidget {
  const _NoteDialog({required this.initial});
  final String initial;
  @override
  State<_NoteDialog> createState() => _NoteDialogState();
}

class _NoteDialogState extends State<_NoteDialog> {
  late final _controller = TextEditingController(text: widget.initial);

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Catatan pribadi'),
      content: TextField(controller: _controller, autofocus: true, maxLines: 3),
      actions: [
        TextButton(onPressed: () => Navigator.pop(context), child: const Text('Batal')),
        FilledButton(onPressed: () => Navigator.pop(context, _controller.text), child: const Text('Simpan')),
      ],
    );
  }
}"""
    ),
    (
        "code-d2-fakes.png",
        DartLexer(),
        """// test/fakes.dart
class MemoryFavoriteStore implements FavoriteStore {
  MemoryFavoriteStore([List<Favorite> initial = const []]) : _rows = [...initial];
  final List<Favorite> _rows;

  @override
  Future<List<Favorite>> getAll() async {
    return [..._rows]..sort((a, b) => b.savedAt.compareTo(a.savedAt));
  }

  @override
  Future<void> insert(Favorite favorite) async {
    _rows.removeWhere((f) => f.recipe.id == favorite.recipe.id);
    _rows.add(favorite);
  }

  @override
  Future<void> updateNote(int id, String note) async {
    final index = _rows.indexWhere((f) => f.recipe.id == id);
    if (index >= 0) _rows[index] = _rows[index].copyWith(note: note);
  }

  @override
  Future<void> delete(int id) async {
    _rows.removeWhere((f) => f.recipe.id == id);
  }
}"""
    ),
    (
        "code-d3-widget-test.png",
        DartLexer(),
        """// test/widget_test.dart
setUp(() {
  SharedPreferencesAsyncPlatform.instance = InMemorySharedPreferencesAsync.empty();
});

testWidgets('Pilihan grid dibaca dari SharedPreferences saat aplikasi dibuka', (tester) async {
  usePhoneSize(tester);
  SharedPreferencesAsyncPlatform.instance =
      InMemorySharedPreferencesAsync.withData({SettingsProvider.keyGrid: true});
  final settings = SettingsProvider();
  await settings.load();

  await tester.pumpWidget(buildApp(okClient(), settings: settings));
  await tester.pumpAndSettle();
  expect(find.byType(RecipeGridCard), findsWidgets);
  expect(find.byType(RecipeTile), findsNothing);
});"""
    ),
    (
        "code-d4-unit-test.png",
        DartLexer(),
        """// test/favorite_database_test.dart (Uji Migrasi v1 ke v2)
test('migrasi versi 1 ke 2 tidak menghapus data', () async {
  final dir = await Directory.systemTemp.createTemp('resepku_test');
  final path = p.join(dir.path, 'lama.db');

  final old = await databaseFactoryFfi.openDatabase(
    path,
    options: OpenDatabaseOptions(
      version: 1,
      onCreate: (db, version) => db.execute(
        'CREATE TABLE favorites (id INTEGER PRIMARY KEY, name TEXT NOT NULL, '
        'data TEXT NOT NULL, saved_at INTEGER NOT NULL)',
      ),
    ),
  );
  await old.insert('favorites', {
    for (final column in ['id', 'name', 'data', 'saved_at']) column: favRendang.toMap()[column],
  });
  await old.close();

  final upgraded = FavoriteDatabase(factory: databaseFactoryFfi, path: path);
  final all = await upgraded.getAll();
  expect(all.single.recipe.name, 'Rendang');
  expect(all.single.note, '');
  await upgraded.close();
  await dir.delete(recursive: true);
});"""
    ),
    (
        "code-lat1-sort.png",
        DartLexer(),
        """// Latihan 1: Urutan Favorit Tersimpan
enum FavoriteSort { newest, name }

// Di SettingsProvider:
static const keySort = 'favorite_sort';
FavoriteSort _favoriteSort = FavoriteSort.newest;
FavoriteSort get favoriteSort => _favoriteSort;

Future<void> setFavoriteSort(FavoriteSort value) async {
  _favoriteSort = value;
  notifyListeners();
  await _prefs.setString(keySort, value.name);
}

// Saat load():
final sortName = await _prefs.getString(keySort);
_favoriteSort = FavoriteSort.values.asNameMap()[sortName] ?? FavoriteSort.newest;

// Di FavoritePage: mengurutkan salinan list ([...favorite.items]) sesuai sort"""
    ),
    (
        "code-lat2-clear.png",
        DartLexer(),
        """// Latihan 2: Hapus Semua Favorit
// Di FavoriteDatabase:
@override
Future<void> deleteAll() async {
  final db = await _database;
  await db.delete(_table); // tanpa where menghapus semua baris
}

// Di FavoriteProvider:
Future<void> clear() async {
  _items.clear();
  notifyListeners();
  await _store.deleteAll();
}

// Di SettingsPage: ListTile dengan AlertDialog konfirmasi & context.mounted"""
    ),
    (
        "code-lat3-v3.png",
        DartLexer(),
        """// Latihan 3 (Bonus): Migrasi ke Versi 3 (cooked_count)
static const _version = 3;

Future<void> _onUpgrade(Database db, int oldVersion, int newVersion) async {
  if (oldVersion < 2) {
    await db.execute("ALTER TABLE $_table ADD COLUMN note TEXT NOT NULL DEFAULT ''");
  }
  if (oldVersion < 3) {
    await db.execute("ALTER TABLE $_table ADD COLUMN cooked_count INTEGER NOT NULL DEFAULT 0");
  }
}

@override
Future<void> incrementCooked(int id) async {
  final db = await _database;
  await db.rawUpdate('UPDATE $_table SET cooked_count = cooked_count + 1 WHERE id = ?', [id]);
}"""
    )
]

def main():
    for filename, lexer, code in SNIPPETS:
        render_carbon(code, lexer, filename)

if __name__ == "__main__":
    main()
