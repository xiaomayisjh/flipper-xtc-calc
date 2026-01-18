let eventLoop = require("event_loop");
let gui = require("gui");
let textInputView = require("gui/text_input");
let submenuView = require("gui/submenu");
let textBoxView = require("gui/text_box");
let dialogView = require("gui/dialog");
let math = require("math");

// XTC calculation core algorithm - V1 version (10 digits)
function calculateV1(code, mode) {
    if (mode === "adb") {
        let i1 = parseInt(code.slice(0, 2));
        let i2 = parseInt(code.slice(2, 4));
        let i3 = parseInt(code.slice(4, 6));
        let i4 = parseInt(code.slice(6, 8));
        let i5 = parseInt(code.slice(8));

        let i6 = i5 ^ (i3 + i4);
        let i7 = i4 ^ i6;
        let i8 = i3 ^ i6;
        let i9 = i1 ^ i6;
        let i10 = i2 ^ i6;

        let result1 = "";
        let nums1 = [i9, i10, i8, i7, i6];
        for (let i = 0; i < nums1.length; i++) {
            let x = nums1[i];
            if (x < 10) {
                result1 += "0" + x.toString();
            } else {
                result1 += x.toString();
            }
        }

        let i1_2 = parseInt(result1.slice(0, 2));
        let i2_2 = parseInt(result1.slice(2, 4));
        let i3_2 = parseInt(result1.slice(4, 6));
        let i4_2 = parseInt(result1.slice(6, 8));
        let i5_2 = parseInt(result1.slice(8));

        let i6_2 = i4_2 ^ i3_2;
        let i7_2 = i5_2 ^ i3_2;
        let i8_2 = i3_2 ^ (i6_2 + i7_2);
        let i9_2 = i1_2 ^ i7_2;
        let i10_2 = i2_2 ^ i7_2;

        let result2 = "";
        let nums2 = [i9_2, i10_2, i6_2, i7_2, i8_2];
        for (let i = 0; i < nums2.length; i++) {
            let x = nums2[i];
            if (x < 10) {
                result2 += "0" + x.toString();
            } else {
                result2 += x.toString();
            }
        }

        return result2;
    } else {
        // Self-test mode
        let i1 = parseInt(code.slice(0, 2));
        let i2 = parseInt(code.slice(2, 4));
        let i3 = parseInt(code.slice(4));

        let i5 = i3 ^ (i1 + i2);
        let i6 = i1 ^ i5;
        let i4 = i2 ^ i5;

        let result1 = "";
        let nums1 = [i6, i4, i5];
        for (let i = 0; i < nums1.length; i++) {
            let x = nums1[i];
            if (x < 10) {
                result1 += "0" + x.toString();
            } else {
                result1 += x.toString();
            }
        }

        let i1_2 = parseInt(result1.slice(0, 2));
        let i2_2 = parseInt(result1.slice(2, 4));
        let i3_2 = parseInt(result1.slice(4));

        let i5_2 = i2_2 ^ i1_2;
        let i6_2 = i3_2 ^ i1_2;
        let i4_2 = i1_2 ^ (i5_2 + i6_2);

        let result2 = "";
        let nums2 = [i5_2, i6_2, i4_2];
        for (let i = 0; i < nums2.length; i++) {
            let x = nums2[i];
            if (x < 10) {
                result2 += "0" + x.toString();
            } else {
                result2 += x.toString();
            }
        }

        return result2;
    }
}

// XTC calculation core algorithm - V2 version (8 digits)
function calculateV2(code, mode) {
    let num = mode === "adb" ? 2 : 1;

    if (!isDigitsOnly(code)) {
        return "";
    }

    let key = parseInt(code[7]) ^ num;
    if (key < 0 || key >= 7) {
        return "";
    }
    
    let v7 = (parseInt(code[key]) - key + 10) % 10;
    
    let result1 = "";
    for (let i = 0; i < 7; i++) {
        let curKey = v7;
        if (i === key) {
            result1 += v7.toString();
        } else {
            let curInt = parseInt(code[i]);
            result1 += ((curInt + 10 - curKey) % 10).toString();
        }
    }

    // Generate random keyId (0-6)
    let keyId = math.floor(math.random() * 7);
    let keyValue = parseInt(result1[keyId]);
    
    let result = "";
    for (let i = 0; i < 7; i++) {
        let curKey = i === keyId ? keyId : keyValue;
        let curInt = parseInt(result1[i]);
        result += ((curInt + curKey) % 10).toString();
    }
    result += (num ^ keyId).toString();
    
    return result;
}

// Main calculation function
function calculateCode(code, mode) {
    if (code.length === 8) {
        // V2 algorithm needs multiple attempts until result differs
        let result = "";
        let attempts = 0;
        while (attempts < 100) {
            result = calculateV2(code, mode);
            if (result !== "" && result !== code) {
                break;
            }
            attempts++;
        }
        return result;
    } else {
        return calculateV1(code, mode);
    }
}

// Helper function
function isDigitsOnly(str) {
    for (let i = 0; i < str.length; i++) {
        let c = str.charCodeAt(i);
        if (c < 48 || c > 57) {
            return false;
        }
    }
    return true;
}

// Global state
let state = {
    mode: "adb",
    inputCode: "",
    result: ""
};

// Create all views
let views = {
    mainMenu: submenuView.makeWith({
        items: [
            "Input Code",
            "Mode: ADB",
            "About",
            "Exit"
        ]
    }),
    
    codeInput: textInputView.makeWith({
        header: "Enter Code",
        minLength: 0,
        maxLength: 20
    }),
    
    result: textBoxView.make(),
    
    about: dialogView.makeWith({
        header: "XTC Calculator",
        text: "ADB & Self-test\nBased on XTC Web\nPorted by xiaomayisjh's AI",
        center: "OK"
    })
};

// Main menu selection event
eventLoop.subscribe(views.mainMenu.chosen, function(_sub, index) {
    if (index === 0) {
        // Input code
        views.codeInput.set("defaultText", state.inputCode);
        gui.viewDispatcher.switchTo(views.codeInput);
    } else if (index === 1) {
        // Toggle mode
        state.mode = state.mode === "adb" ? "zj" : "adb";
        let modeText = state.mode === "adb" ? "ADB" : "Self-test";
        views.mainMenu.set("items", [
            "Input Code",
            "Mode: " + modeText,
            "About",
            "Exit"
        ]);
        gui.viewDispatcher.switchTo(views.mainMenu);
    } else if (index === 2) {
        // About
        gui.viewDispatcher.switchTo(views.about);
    } else if (index === 3) {
        // Exit
        eventLoop.stop();
    }
});

// Text input completion event
eventLoop.subscribe(views.codeInput.input, function(_sub, text) {
    state.inputCode = text;
    
    // Validate input
    if (text.length === 0) {
        views.result.set("text", "Error: Please enter code");
        gui.viewDispatcher.switchTo(views.result);
        return;
    }
    
    if (!isDigitsOnly(text)) {
        views.result.set("text", "Error: Code must be digits");
        gui.viewDispatcher.switchTo(views.result);
        return;
    }
    
    // Calculate result
    let result = calculateCode(text, state.mode);
    
    if (result === "") {
        views.result.set("text", "Error: Calculation failed\nCheck input format\n\nSupported lengths:\n- 8 digits (V2)\n- 10 digits (V1)");
    } else {
        let modeText = state.mode === "adb" ? "ADB" : "Self-test";
        views.result.set("text", "Success!\n\nMode: " + modeText + "\nInput: " + text + "\nResult: " + result + "\n\nNote: If watch shows\n'Verifying', it's V3\nversion, use QMMI");
        state.result = result;
    }
    
    gui.viewDispatcher.switchTo(views.result);
});

// About dialog button event
eventLoop.subscribe(views.about.input, function(_sub, button) {
    gui.viewDispatcher.switchTo(views.mainMenu);
});

// Back button handler
eventLoop.subscribe(gui.viewDispatcher.navigation, function(_sub, _item) {
    gui.viewDispatcher.switchTo(views.mainMenu);
});

// Start application
gui.viewDispatcher.switchTo(views.mainMenu);
eventLoop.run();
