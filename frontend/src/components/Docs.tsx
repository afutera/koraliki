export default function Docs(){
    return(
        <div>
            <h2 className="text-center">Poradnik</h2>
            <h3>Logowanie i rejestracja</h3>
            <p>Przyciski logowania i rejestracji znajdują się w prawym górnym rogu. W wersji mobilnej jest tylko logowanie, a na stronę rejestracji można przejść linkiem na dole strony logowania.<br/>
            <ul>Dane wymagane do rejestracji:
                <li>adres email - nazwa używana do logowania, system nie wysyła na niego maili, musi byc unikalny,</li>
                <li>nazwa użytkownika, która będzie widoczna dla innych, musi byc unikalna,</li>
                <li>hasło - min. 10 znaków, w tym 1 duża litera, 1 cyfra i 1 znak specjalny.</li>
            </ul>
            Aby się wylogować, należy kliknąć na nazwę użytkownika w prawym górnym rogu i wybrać "Wyloguj" z menu rozwijanego.</p>
            <h3>Publiczna galeria</h3>
            <p>W galerii dostępne są publiczne wzory. Możliwe jest filtrowanie po tytule, autorze, rozmiarze w podkładkach i kolorach. 
            Przy filtrowaniu po rozmiarze brana jest pod uwagę liczba podkładek potrzebna do ułożenia. Przy opcji "zawierające kolory" zostaną pokazane wszystkie wzory zawierające przynajmniej jeden wybrany kolor. Przy opcji "niezwierające kolorów" zostaną pokazane wszystkie wzory niezwierające żadnego.
            Przy każdym wzorze jest opcja otwarcia bardziej szczegółowej strony. Zalogowany użytkownik może też dodać wzór do ulubionych, jeśli nie jest jego autorem</p>
            <h3>Szczegóły wzoru</h3>
            <p>Na stronie ze szczegłółami można zobaczyć wzór w dużym formacie oraz listę koralików potrzebnych do jego zbudowania.<br/>
            Można też pobrać 2 pliki PDF:
            <ul>
                <li>Przycisk w nagłówku: PDF z instrukcją ułożenia. Po wydrukowaniu można podłożyć go pod przezroczystą podkładkę i skopiować wzór. Zalecany jest wydruk na kartce A4, aby koraliki miały poprawny rozmiar. Jeśłi wzór nie mieści się na jednej kartce, to zostanie podzielony, a strony będą ponumerowane.</li>
                <li>Przycisk "pobierz listę" na dole: tworzy PDF z taką samą listą koralików, jaka jest widoczna na stronie.</li>
            </ul>
            W prawym górnym rogu panelu szczegółów znajduje się opcja ocenienia wzoru. Jest ona dostępna tylko dla zalogowanych i każdy może ocenić każdy wzór tylko raz. Ponowna ocena usuwa pierwszą.
            </p>
            <h3>Dodawanie nowego wzoru</h3>
            <p>Dodawanie nowych wzorów jest dostępne tylko dla zalogowanych użytkowników, za pomoca opcji "stwórz wzór" w menu głównym.<br/>
            Na początku należy określić tytuł (możliwy do zmiany później), rozmiar (niemożliwy do zmiany później) i początkową paletę. Wybór palety powoduje tylko dodanie kolorów na pasek kolorów. Można mieszać kolory z kilku palet.
            Palety są definiowane przez administratorów i odzwierciedlają opcje dostępne na rynku.<br/>
            Po dodaniu wzór jest oznaczony jako prywatny i nie widać go w galerii. Oznacz go jako publiczny, gdy będzie gotowy. Jeśli chcesz edytować istniejący wzór, udaj się na swój profil.</p>
            <h3>Edycja wzoru</h3>
            <img src="/edytor-obraz.png" alt="Zrzut ekranu edytora z zaznaczonymi przyciskami" className="img-fluid mx-auto d-block"/>
            <p>Edytor umożliwia stawianie koralików poprzez klikanie na wzór (lub przeciąganie). Możliwe jest także umieszczenie swojego pliku pod koralikami i wzorowanie się na nim. Maksymalna liczba takich obrazów pomocniczych to 3 i muszą byc w formacie JPEG lub PNG.</p>
            <p><ul>Dostępne narzędzia:
                <li>Ogólne:<ul>
                <li>1: Wybór warstw - obrazy pomocnicze lub koraliki</li>
                <li>2: Zmiana tytułu i publiczności</li>
                <li>3: Przesuwanie dla przybliżeń, gdzie nie cały wzór jest widoczny jednocześnie (możliwe też przesuwanie za pomocą scrollbarów z włączonym innym narzędziem)</li>
                <li>4: Przybliżanie i oddalanie</li>
                <li>5: Zapis - informacja o tym, czy są niezapisane zmiany, jest widoczna obok przełącznika publiczności</li>
                    </ul></li>
                <li>Dla obrazów:<ul>
                    <li>6: Ołówek</li><li>7: Linia</li><li>8: Wypełnienie kolorem</li><li>9: Gumka</li>
                    <li>13: Wybór koloru spośród już użytych</li><li>14: Dodanie nowego koloru - w wersji mobilnej zamiast wyboru na panelu należy nacisnąć przycisk, wyskakuje okienko.</li></ul></li>
                    <li>Dla obrazów pomocniczych:
                        <li>10: Przesuwanie obrazu - należy kliknąć na wybrany obraz</li>
                        <li>11: Skalowanie obrazu - należy kliknąć na wybrany obraz </li>
                        <li>12: Szybkie usuwanie - należy kliknąć na wybrany obraz</li>
                        <li>15: Dodawanie nowego - najpierw wybrać plik, a potem nacisnąć przycisk</li>
                        <li>16: Usuwanie z listy</li>
                    </li>
            </ul>
            W wersji mobilnej widoczne są tylko narzędzia aktualnej warstwy.<br/>
            Użytkownik jest automatyczne wylogowywany godzinę po zalogowaniu. Jeśli są wtedy niezapisane zmiany, powstanie prywatna kopia zapasowa.</p>
            <h3>Profil użytkownika</h3>
            <p>Profil innego użytkownika można obejrzeć przez szczegóły wzoru, klikając na pseudonim autora. Profil pokazuje nazwę, krótki opis, datę dołączenia, stworzone wzory publiczne i ulubione wzory.<br/>
            Zalogowany użytkownik ma dostęp do swojego profilu poprzez menu rozwijane z nazwą użytkownika w prawym górnym rogu. Oprócz wymienionych czynności może też edytaować swój profil za pomocą przycisku w nagłówku. Tym samym przyciskiem zmienia się hasło.
            Galeria na własnym profilu udostępnia inne przyciski: edycję wzoru (przenosi do edytora), usunięcie (z potwierdzeniem) i tworzenie prywatnej kopii.</p>
        </div>
    )
}