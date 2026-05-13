let chartInstance = null;

// ===============================
// MAIN FUNCTION
// ===============================
async function getUser() {

    const username =
        document.getElementById("username").value.trim();

    if (username === "") {

        alert("Please enter GitHub username");
        return;
    }

    // Show Loader
    document.getElementById("loader")
        .classList.remove("hidden");

    // Hide Result
    document.getElementById("result")
        .classList.add("hidden");

    // Hide Error
    document.getElementById("error")
        .classList.add("hidden");

    try {

        // ===============================
        // FETCH USER PROFILE
        // ===============================
        const userResponse = await fetch(
            `https://api.github.com/users/${username}`
        );

        if (!userResponse.ok) {

            throw new Error("User not found");
        }

        const user =
            await userResponse.json();

        // ===============================
        // FETCH REPOSITORIES
        // ===============================
        const repoResponse = await fetch(
            `https://api.github.com/users/${username}/repos?per_page=100`
        );

        const repos =
            await repoResponse.json();

        // ===============================
        // UPDATE PROFILE UI
        // ===============================
        document.getElementById("avatar").src =
            user.avatar_url;

        document.getElementById("name").innerText =
            user.name || user.login;

        document.getElementById("bio").innerText =
            user.bio || "No Bio Available";

        document.getElementById("repos").innerText =
            user.public_repos;

        document.getElementById("followers").innerText =
            user.followers;

        document.getElementById("following").innerText =
            user.following;

        document.getElementById("profileLink").href =
            user.html_url;

        // ===============================
        // TOTAL STARS
        // ===============================
        let totalStars = 0;

        repos.forEach(repo => {

            totalStars += repo.stargazers_count;
        });

        document.getElementById("stars").innerText =
            totalStars;

        // ===============================
        // LANGUAGE DATA
        // ===============================
        const languageData = {};

        repos.forEach(repo => {

            if (repo.language) {

                if (languageData[repo.language]) {

                    languageData[repo.language]++;

                } else {

                    languageData[repo.language] = 1;
                }
            }
        });

        // ===============================
        // RENDER CHART
        // ===============================
        renderChart(languageData);

        // ===============================
        // TOP REPOSITORIES
        // ===============================
        const repoList =
            document.getElementById("repoList");

        repoList.innerHTML = "";

        const topRepos = repos
            .sort((a, b) =>
                b.stargazers_count - a.stargazers_count
            )
            .slice(0, 5);

        topRepos.forEach(repo => {

            repoList.innerHTML += `

                <div class="bg-gray-100 p-4 rounded-xl">

                    <div class="flex justify-between">

                        <h3 class="font-bold">
                            ${repo.name}
                        </h3>

                        <span>
                            ⭐️ ${repo.stargazers_count}
                        </span>

                    </div>

                    <p class="text-sm text-gray-600 mt-2">
                        ${repo.language || "Unknown"}
                    </p>
                    <a
                        href="${repo.html_url}"
                        target="_blank"
                        class="text-blue-600 text-sm mt-2 inline-block"
                    >
                        Open Repository
                    </a>

                </div>
            `;
        });

        // ===============================
        // SHOW RESULT
        // ===============================
        document.getElementById("loader")
            .classList.add("hidden");

        document.getElementById("result")
            .classList.remove("hidden");

    } catch (error) {

        console.log(error);

        document.getElementById("loader")
            .classList.add("hidden");

        document.getElementById("error")
            .classList.remove("hidden");
    }
}

// ===============================
// CHART FUNCTION
// ===============================
function renderChart(languageData) {

    const ctx =
        document.getElementById("chart")
            .getContext("2d");

    // Destroy old chart
    if (chartInstance) {

        chartInstance.destroy();
    }

    // Empty data handling
    if (Object.keys(languageData).length === 0) {

        languageData["No Data"] = 1;
    }

    chartInstance = new Chart(ctx, {

        type: "doughnut",

        data: {

            labels: Object.keys(languageData),

            datasets: [{

                data: Object.values(languageData),

                backgroundColor: [
                    "#3b82f6",
                    "#8b5cf6",
                    "#ec4899",
                    "#10b981",
                    "#f59e0b",
                    "#6366f1"
                ]
            }]
        },

        options: {

            responsive: true,

            plugins: {

                legend: {

                    position: "bottom"
                }
            }
        }
    });
}

// ===============================
// DARK MODE
// ===============================
function toggleDarkMode() {

    document.body.classList.toggle("bg-black");

    document.body.classList.toggle("text-white");
}

// ===============================
// ENTER KEY SUPPORT
// ===============================
document
    .getElementById("username")
    .addEventListener("keypress", function (e) {

        if (e.key === "Enter") {

            getUser();
        }
    });