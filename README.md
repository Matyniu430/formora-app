# Formora

Platforma do tworzenia **planów treningowych, dietetycznych i suplementacyjnych** dla klientów.

- 🏋️ **Panel trenera (admin)** – tworzenie i przypisywanie planów klientom
- 📊 **Dashboard klienta** – wszystkie dane, informacje i plany w jednym miejscu
- 💬 **Czat** – komunikacja trenera z klientem

> ⚠️ **Zastrzeżenie:** projekt nie jest rozwijany od 2025 roku i zawiera znane błędy (m.in. przy dodawaniu filmów).

---

## Wymagania

- [Git](https://git-scm.com/)
- [PHP](https://www.php.net/) 8.1–8.4 i [Composer](https://getcomposer.org/)
- [Node.js](https://nodejs.org/) z npm
- [XAMPP](https://www.apachefriends.org/) (lub inny lokalny serwer MySQL)

## Instalacja

1. Sklonuj repozytorium do wybranego folderu:

   ```bash
   git clone https://github.com/Matyniu430/formora-app.git
   cd formora-app
   ```

2. Zainstaluj zależności:

   ```bash
   composer install
   npm install
   ```

3. Utwórz plik konfiguracyjny i wygeneruj klucz aplikacji:

   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

## Baza danych

1. Otwórz **XAMPP Control Panel** i kliknij **Start** przy **MySQL** (oraz przy **Apache**, jeśli chcesz używać phpMyAdmin).

2. Utwórz pustą bazę danych, np. **`formora`** – w phpMyAdmin pod adresem [http://localhost/phpmyadmin](http://localhost/phpmyadmin) → **Nowa** → nazwa `formora` → kodowanie `utf8mb4_unicode_ci` → **Utwórz**.

3. Sprawdź dane połączenia w pliku `.env` (poniżej domyślne ustawienia XAMPP):

   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=formora
   DB_USERNAME=root
   DB_PASSWORD=
   ```

4. Utwórz wszystkie tabele i konta testowe:

   ```bash
   php artisan migrate --seed
   ```

   `migrate` tworzy tabele na podstawie plików z `database/migrations`, a `--seed` dodaje do nich konta testowe i przykładowe dane.

## Uruchomienie

Upewnij się, że **MySQL w XAMPP jest uruchomiony**, a następnie otwórz **dwa terminale** i w każdym uruchom jedno polecenie:

| Terminal 1 | Terminal 2 |
|---|---|
| `npm run dev` | `php artisan serve` |

Aplikacja będzie dostępna pod adresem [http://localhost:8000](http://localhost:8000).

## Jak testować

Do dyspozycji są dwa konta testowe:

| Rola | Adres logowania | E-mail | Hasło |
|---|---|---|---|
| Trener (admin) | `/admin/login` | `mateusz@example.com` | `password123` |
| Klient | `/customer/login` | `john@example.com` | `password123` |

1. Zaloguj się jako **admin** i utwórz plany: treningowy, dietetyczny i suplementacyjny.
2. Zaloguj się jako **klient** i sprawdź, jak plany wyglądają w widoku klienta.

## Rozwiązywanie problemów

- **`composer install` zgłasza niezgodną wersję PHP** (np. przy PHP 8.5) – użyj PHP 8.1–8.4 albo zainstaluj zależności z pominięciem tego wymagania:

  ```bash
  composer install --ignore-platform-req=php
  ```

- **Błąd `SQLSTATE[HY000] [2002]` lub `Connection refused`** – MySQL nie jest uruchomiony. Włącz go w XAMPP Control Panel.

- **Błąd `Unknown database`** – baza nie została utworzona albo jej nazwa różni się od `DB_DATABASE` w `.env`.
