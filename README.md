# Web Development Project 5 - *AnimeDash*

Submitted by: **Brianna Chung Z23744895**

This web app: **AnimeDash is a React dashboard that pulls live anime data from the Kitsu JSON:API (https://kitsu.io/api/edge). It shows summary stats (how many titles match your filters, median star score, average community size), then lets you combine search, category, release status, user-count bounds, and a minimum rating slider. Results appear in a sortable-style table with posters, scores, episodes, format, status, and user counts—styled as a glassmorphism “night city” UI with a sidebar for navigation.**

Time spent: **2** hours spent in total

## Required Features

The following **required** functionality is completed:

- [X] **The site has a dashboard displaying a list of data fetched using an API call**
  - The dashboard should display at least 10 unique items, one per row
  - The dashboard includes at least two features in each row
- [X] **`useEffect` React hook and `async`/`await` are used**
- [X] **The app dashboard includes at least three summary statistics about the data** 
  - The app dashboard includes at least three summary statistics about the data, such as:
    - ***Dataset Size***
    - ***Mean User Count***
    - ***Median Star Rating***
    - ***User Count Range***
- [X] **A search bar allows the user to search for an item in the fetched data**
  - The search bar **correctly** filters items in the list, only displaying items matching the search query
  - The list of results dynamically updates as the user types into the search bar
- [X] **An additional filter allows the user to restrict displayed items by specified categories**
  - The filter restricts items in the list using a **different attribute** than the search bar 
  - The filter **correctly** filters items in the list, only displaying items matching the filter attribute in the dashboard
  - The dashboard list dynamically updates as the user adjusts the filter

The following **optional** features are implemented:

- [X] Multiple filters can be applied simultaneously
- [X] Filters use different input types
  - e.g., as a text input, a dropdown or radio selection, and/or a slider
- [X] The user can enter specific bounds for filter values

The following **additional** features are implemented:

* [ ] List anything else that you added to improve the site's functionality!

## Video Walkthrough

This is the requested screenshot of my anime dashboard:

![Part 1 Screenshot](Simple_Screenshot.png)

This is a video walkthrough of my anime dashboard before I added the optional features, background and theme to match the Anime Dashboard:

![Part 1 Gif](Project5_Part1.gif)

This is the video walkthrough of my anime dashboard after I added the optional stretch features, background and theme to match:

![Part 2 Gif](Project5_Part2.gif)

GIF created with ...  

[Kap](https://getkap.co/) for macOS


## Notes

Describe any challenges encountered while building the app:

- Getting the buttons to work
  - I had to add an OnClick function to my App.jsx to finally get the buttons to work properly
- I had difficulty getting a theme and background that would suit the API theme/topic that I chose.
  - I had to consult with Cursor to help me build a more suitable and visually appealing theme and background that my users and myself would like.

## License

    Copyright [2026] [Brianna Chung]

    Licensed under the Apache License, Version 2.0 (the "License");
    you may not use this file except in compliance with the License.
    You may obtain a copy of the License at

        http://www.apache.org/licenses/LICENSE-2.0

    Unless required by applicable law or agreed to in writing, software
    distributed under the License is distributed on an "AS IS" BASIS,
    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
    See the License for the specific language governing permissions and
    limitations under the License.