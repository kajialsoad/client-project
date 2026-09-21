import $ from "jquery";
import PerfectScrollbar from 'perfect-scrollbar';
import feather from 'feather-icons';

const submenu_animation_speed = 200;

function initSidebarAccordion() {
  if (!$(".page-sidebar").length) {
    return;
  }

  var select_sub_menus = $(".accordion-menu li:not(.open) ul"),
    active_page_sub_menu_link = $(".accordion-menu li.active-page > a");

  select_sub_menus.hide();

  const container = document.querySelector(".page-sidebar .accordion-menu");
  if (!container) {
    return;
  }

  const ps = new PerfectScrollbar(container);

  if (
    $("body").hasClass("page-sidebar-collapsed") &&
    $(window).width() > 1350
  ) {
    ps.destroy();
  }

  $(document).off("click.adminSidebar", ".page-sidebar .accordion-menu li a");
  $(document).on("click.adminSidebar", ".page-sidebar .accordion-menu li a", function (e) {
    var sub_menu = $(this).next("ul"),
      parent_list_el = $(this).parent("li"),
      active_list_element = parent_list_el.siblings(".open"),
      show_sub_menu = function () {
        sub_menu.slideDown(submenu_animation_speed);
        parent_list_el.addClass("open");
        ps.update();
      },
      hide_sub_menu = function () {
        sub_menu.slideUp(submenu_animation_speed);
        parent_list_el.removeClass("open");
        ps.update();
      },
      hide_active_menu = function () {
        active_list_element.children("ul").slideUp(submenu_animation_speed);
        active_list_element.removeClass("open");
        ps.update();
      };

    if (sub_menu.length) {
      if (
        $("body").hasClass("page-sidebar-collapsed") &&
        $(window).width() > 1350
      ) {
        e.preventDefault();
        return;
      }

      if (!parent_list_el.hasClass("open")) {
        if (active_list_element.length) {
          hide_active_menu();
        }
        show_sub_menu();
      } else {
        hide_sub_menu();
      }

      return false;
    }
  });

  if ($(".active-page > ul").length) {
    active_page_sub_menu_link.click();
  }
}

let adminSidebarReady = false;
let tooltipsReady = false;

function initBootstrapTooltips() {
  if (tooltipsReady) {
    return;
  }

  const bootstrapApi = window.bootstrap;
  if (!bootstrapApi?.Tooltip) {
    return;
  }

  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((element) => {
    if (!bootstrapApi.Tooltip.getInstance(element)) {
      new bootstrapApi.Tooltip(element);
    }
  });
  tooltipsReady = true;
}

export function initAdminSidebar() {
  if (!adminSidebarReady) {
    initSidebarAccordion();
    adminSidebarReady = true;
  }
  initBootstrapTooltips();
  feather.replace();
}

$(document).ready(function () {
  "use strict";

  const delay = (function () {
    var timer = 0;
    return function (callback, ms) {
      clearTimeout(timer);
      timer = setTimeout(callback, ms);
    };
  })();

  const searchResults = function () {
    $(".header-search input").on("input", function () {
      var value = $(this).val();
      if (value.length > 0) {
        $("body").addClass("search-results-show");
        $("span.search-input-value").html(value);
      } else {
        $("body").removeClass("search-results-show");
      }
      $(".search-results .search-result-list").fadeOut(1);
      delay(function () {
        if (!$.trim($(".header-search input").val()).length != 0) {
          $(".search-results .search-result-list").fadeOut(1);
        } else {
          $(".search-results .search-result-list").fadeIn();
        }
      }, 500);
    });

    $(document).keyup(function (e) {
      if ($("body").hasClass("search-results-show")) {
        if (e.keyCode === 27) {
          $("body").removeClass("search-results-show");
        } // Close on escape
      }
    });

    $(document).mouseup(function (e) {
      var container = $(".search-results");
      var container2 = $(".header-search input");
      if (
        !container.is(e.target) &&
        !container2.is(e.target) &&
        container.has(e.target).length === 0 &&
        container2.has(e.target).length === 0
      ) {
        $("body").removeClass("search-results-show");
      }
    });

    $("#closeSearch").on("click", function () {
      $("body").removeClass("search-results-show");
    });
  };

  function toggleCollapsedSidebar() {
    $("body").toggleClass("page-sidebar-collapsed");

    const container = document.querySelector(".page-sidebar .accordion-menu");
    if (!container) {
      return;
    }

    const ps = new PerfectScrollbar(container);

    if ($("body").hasClass("page-sidebar-collapsed")) {
      ps.destroy();
    }
  }

  // #sidebar-toggle is handled in Topnav.js (React) — do not bind here too.
  $(document).on("click", "#sidebar-collapsed-toggle", function (e) {
    e.preventDefault();
    toggleCollapsedSidebar();
  });

  $(".close-search").on("click", function () {
    $("body").removeClass("search-show");
  });

  $("#toggle-search").on("click", function () {
    $("body").addClass("search-show");
  });

  (function () {
    feather.replace();
  })();

  function global() {
    // Form Validation
    var forms = document.querySelectorAll(".needs-validation");

    // Loop over them and prevent submission
    Array.prototype.slice.call(forms).forEach(function (form) {
      form.addEventListener(
        "submit",
        function (event) {
          if (!form.checkValidity()) {
            event.preventDefault();
            event.stopPropagation();
          }

          form.classList.add("was-validated");
        },
        false
      );
    });
  }

  const activitySidebar = function () {
    $("#activity-sidebar-toggle").on("click", function (e) {
      $("body").toggleClass("activity-sidebar-show");
      e.preventDefault();
    });

    $(".activity-sidebar-overlay").on("click", function (e) {
      $("body").toggleClass("activity-sidebar-show");
    });

    $("#activity-sidebar-close").on("click", function (e) {
      $("body").removeClass("activity-sidebar-show");
    });
  };

  searchResults();
  global();
  activitySidebar();
});

$(window).on("load", function () {
  setTimeout(function () {
    $("body").addClass("no-loader");
  }, 1000);
});
