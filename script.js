var data;

$(document).ready(function(){
    $("input#submit").click( function(event){
        event.preventDefault();
	$("#usertext").hide("slow");
        $("#submit").hide("slow");
	data = parseText( $("textarea#usertext").val() ); /* Write to persisten var */
	displayText(data);
	$("form#managedisplay").show("slow");
    });
    $("input#harder").click( function(event){
	event.preventDefault();
	data = makeItHarder(data);
	displayText(data);
    })    
    $("input#easier").click( function(event){
	event.preventDefault();
	data = makeItEasier(data);
	displayText(data);
    })
    $("input#show").click( function(event){
	event.preventDefault();
	data = setAllWordsToState(data,0);
	displayText(data);
    })
    $("input#initials").click( function(event){
	event.preventDefault();
	data = setAllWordsToState(data,1);
	displayText(data);
    })
    $("input#hide").click( function(event){
	event.preventDefault();
	data = setAllWordsToState(data,2);
	displayText(data);
    })
});

function parseText(rawText){
    var textData = {};
    textData.lines = [];
    textData.wordDisplayState = []; /* matches number of words, ignorant of lines */
    var wordCounter = 0;

    var rawLines = rawText.split(/\n/);
    for (var i=0; i<rawLines.length; i++){ 
	rawWords = rawLines[i].split(/ /);
	textData.lines[i] = {};
	textData.lines[i].wordStr = [];
	textData.lines[i].wordIndex = [];
	for (var j=0; j<rawWords.length; j++){
	    textData.lines[i].wordStr[j] = rawWords[j];
	    textData.lines[i].wordIndex[j] = wordCounter;
	    textData.wordDisplayState[wordCounter++] = 0;
	}
    }
    return textData;
}

function displayText(textData){
    var htmlOut="";
    var fullWord;
    var firstLetter;
    var blank;
    var id;
    for (var i=0; i<textData.lines.length; i++) {
	for (var j=0; j<textData.lines[i].wordStr.length; j++) {
	    fullWord = textData.lines[i].wordStr[j];
	    if (fullWord.length==1) {
		firstLetter = fullWord; /* Do not underline first letter if word is 1 letter long */
	    } else { 
		firstLetter = "<u>"+fullWord.substring(0,1)+Array(fullWord.length).join("_")+"</u>";
	    }
	    blank = Array(fullWord.length+1).join("_");
	    id = textData.lines[i].wordIndex[j];
	    if (textData.wordDisplayState[id]==0) { classFull = "" } else { classFull = "hide" }
	    if (textData.wordDisplayState[id]==1) { classFirst = "" } else { classFirst = "hide" }
	    if (textData.wordDisplayState[id]==2) { classBlank = "" } else { classBlank = "hide" }
	    htmlWord = "<span class='word' id='"+id+"'>";
	    htmlWord += "<a title='Click to hide word' class='full "+classFull+"'>"+fullWord+"</a>";
	    htmlWord += "<a title='Click to show word' class='first "+classFirst+"'>"+firstLetter+"</a>";
	    htmlWord += "<a title='Click to show first letter' class='blank "+classBlank+"'>"+blank+"</a>";
	    htmlWord += "</span> ";
	    htmlOut += htmlWord;
	}
	htmlOut += "<br/>";
    }
    $("#display").html(htmlOut).show("slow");

    /* Add listeners */
    for (var i=0; i<textData.wordDisplayState.length; i++) {
	$("span#"+i).children(".full").click(function(event){
	    $(this).addClass("hide").parent().children(".blank").removeClass("hide");
	}).mouseenter(function() {
	    $(this).addClass("hover");
	}).mouseleave(function(){
	    $(this).removeClass("hover");
	     });	
	$("span#"+i).children(".first").click(function(event){
	    $(this).addClass("hide").parent().children(".full").removeClass("hide");
	}).mouseenter(function() {
	    $(this).addClass("hover");
	}).mouseleave(function(){
	    $(this).removeClass("hover");
	     });
	$("span#"+i).children(".blank").click(function(event){
	    $(this).addClass("hide").parent().children(".first").removeClass("hide");
	}).mouseenter(function() {
	    $(this).addClass("hover");
	}).mouseleave(function(){
	    $(this).removeClass("hover");
	     });	
    }
}

function makeItHarder(textData) {
    textData = changeStateGradually(textData,1,2);
    textData = changeStateGradually(textData,0,1);
    return textData;
}

function makeItEasier(textData) {
    textData = changeStateGradually(textData,1,0);
    textData = changeStateGradually(textData,2,1);
    return textData;
}

function setAllWordsToState(textData,state) {
    for (var i=0; i<textData.wordDisplayState.length; i++) {
	textData.wordDisplayState[i]=state;
    }
    return textData;
}

function changeStateGradually(textData, fromState, toState){
    wordsInOriginalState = findWordsByState( textData, fromState);

    harderBy = 0.15; /*Downgrade this fraction of full words to initials or initials to hidden*/
    biteSizeChunk = 5; /* Min number of words hidden each pass */

    numToChange = howManyToTrim( harderBy, biteSizeChunk, wordsInOriginalState.length );
    wordsInOriginalState = shuffle(wordsInOriginalState);
    for (var i=0; i<numToChange; i++) {
	textData.wordDisplayState[wordsInOriginalState[i]]=toState;
    }

    return textData;
}

function shuffle(array) {
    for (var i = array.length - 1; i > 0; i--) {
	var j = Math.floor(Math.random() * (i + 1));
	var temp = array[i];
	array[i] = array[j];
	array[j] = temp;
    }
    return array;
}

function findWordsByState(textData,state){
    found = [];
    for ( var i=0; i<textData.wordDisplayState.length; i++) {
	if (textData.wordDisplayState[i]==state) { found.push(i); }
    }
    return found;
}

function howManyToTrim(harderBy, biteSizeChunk, currentNumber) {
    /* harderBy is the percent increase at the beinning. */
    /* near the end, we instead hide biteSizeChunk words per pass */
    return Math.max(Math.ceil(harderBy * currentNumber), biteSizeChunk);
}